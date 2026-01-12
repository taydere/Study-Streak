import { useEffect, useState } from "react";
import { addDays, toDayKey } from "../utils/date";
import { getAllCompletedDays, getTotals } from "../db/sessions";

function computeCurrentAndBestStreak(completedDays: string[], today: string) {
  const set = new Set(completedDays);

  // Best streak: scan sorted list and count runs
  let best = 0;
  let run = 0;

  for (let i = 0; i < completedDays.length; i++) {
    if (i === 0) {
      run = 1;
    } else {
      const prev = completedDays[i - 1];
      const expected = addDays(prev, 1);
      run = completedDays[i] === expected ? run + 1 : 1;
    }
    if (run > best) best = run;
  }

  // Current streak: count backwards from today if today complete, otherwise from yesterday
  let current = 0;
  let cursor = set.has(today) ? today : addDays(today, -1);

  while (set.has(cursor)) {
    current += 1;
    cursor = addDays(cursor, -1);
  }

  return { currentStreak: current, bestStreak: best };
}

export function useStreakStats(refreshKey: number) {
  const [todayComplete, setTodayComplete] = useState(false);
  const [currentStreak, setCurrentStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [totalCompletedDays, setTotalCompletedDays] = useState(0);

  useEffect(() => {
    let mounted = true;

    async function load() {
      const today = toDayKey(new Date());
      const completedDays = await getAllCompletedDays();
      const totals = await getTotals();
      const { currentStreak, bestStreak } = computeCurrentAndBestStreak(completedDays, today);

      if (!mounted) return;

      setTodayComplete(completedDays.includes(today));
      setCurrentStreak(currentStreak);
      setBestStreak(bestStreak);
      setTotalCompletedDays(totals.totalCompletedDays);
    }

    load().catch(console.error);

    return () => {
      mounted = false;
    };
  }, [refreshKey]);

  return { todayComplete, currentStreak, bestStreak, totalCompletedDays };
}