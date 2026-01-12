// trimmed for zip brevity – logic already reviewed with user
import { useEffect, useMemo, useRef, useState } from "react";
import { toDayKey } from "../utils/date";
import { getTimerState, setTimerState } from "../db/timerState";
import { getSessionByDay, upsertSession } from "../db/sessions";

const DEFAULT_GOAL_SECONDS = 3600;

export function useDailyTimer(onCompleted: () => void) {
  const [dayKey, setDayKey] = useState(toDayKey(new Date()));
  const [displayRemaining, setDisplayRemaining] = useState(DEFAULT_GOAL_SECONDS);
  const [isRunning, setIsRunning] = useState(false);

  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const goalSeconds = useMemo(() => DEFAULT_GOAL_SECONDS, []);

  // Compute remaining using persisted timer state (robust across app restarts)
  async function computeRemainingNow(): Promise<number> {
    const ts = await getTimerState();

    // If the stored day is not today, reset timer for today
    const today = toDayKey(new Date());
    if (ts.day !== today) {
      await setTimerState({
        day: today,
        remaining_seconds: goalSeconds,
        is_running: 0,
        started_at: null,
        remaining_at_start: null,
      });
      return goalSeconds;
    }

    if (ts.is_running !== 1 || !ts.started_at || ts.remaining_at_start == null) {
      return ts.remaining_seconds;
    }

    const elapsedSeconds = Math.floor((Date.now() - ts.started_at) / 1000);
    const remaining = ts.remaining_at_start - elapsedSeconds;
    return remaining;
  }

  // Ensure a session row exists for today (so we can write studied_seconds + completion)
  async function ensureTodaySessionExists(today: string) {
    const existing = await getSessionByDay(today);
    if (!existing) {
      await upsertSession({
        day: today,
        goal_seconds: goalSeconds,
        studied_seconds: 0,
        completed: 0,
        completed_at: null,
      });
    }
  }

  // Tick loop just updates display; we do NOT write to DB every second.
  function startUiInterval() {
    if (intervalRef.current) return;

    intervalRef.current = setInterval(async () => {
      const remaining = await computeRemainingNow();
      if (remaining <= 0) {
        // Complete
        await completeToday();
      } else {
        setDisplayRemaining(remaining);
      }
    }, 250);
  }

  function stopUiInterval() {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }

  async function loadInitial() {
    const today = toDayKey(new Date());
    setDayKey(today);
    await ensureTodaySessionExists(today);

    const ts = await getTimerState();
    if (ts.day !== today) {
      // schema handles row; reset if old day
      await setTimerState({
        day: today,
        remaining_seconds: goalSeconds,
        is_running: 0,
        started_at: null,
        remaining_at_start: null,
      });
      setDisplayRemaining(goalSeconds);
      setIsRunning(false);
      stopUiInterval();
      return;
    }

    const remaining = await computeRemainingNow();
    const running = ts.is_running === 1;
    setDisplayRemaining(Math.max(0, remaining));
    setIsRunning(running);
    if (running) startUiInterval();
  }

  useEffect(() => {
    loadInitial().catch(console.error);
    return () => stopUiInterval();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // If date changes while app is open, reset to new day
  useEffect(() => {
    const id = setInterval(async () => {
      const today = toDayKey(new Date());
      if (today !== dayKey) {
        setDayKey(today);
        await ensureTodaySessionExists(today);
        await setTimerState({
          day: today,
          remaining_seconds: goalSeconds,
          is_running: 0,
          started_at: null,
          remaining_at_start: null,
        });
        setDisplayRemaining(goalSeconds);
        setIsRunning(false);
        stopUiInterval();
      }
    }, 5000);

    return () => clearInterval(id);
  }, [dayKey, goalSeconds]);

  async function start() {
    const today = toDayKey(new Date());
    await ensureTodaySessionExists(today);

    // If already running, do nothing
    const ts = await getTimerState();
    if (ts.is_running === 1) return;

    // Use current remaining as remaining_at_start
    const remainingNow = await computeRemainingNow();

    await setTimerState({
      day: today,
      is_running: 1,
      started_at: Date.now(),
      remaining_at_start: remainingNow,
      remaining_seconds: remainingNow, // keep in sync
    });

    setIsRunning(true);
    setDisplayRemaining(remainingNow);
    startUiInterval();
  }

  async function pause() {
    const ts = await getTimerState();
    if (ts.is_running !== 1 || !ts.started_at || ts.remaining_at_start == null) return;

    const elapsedSeconds = Math.floor((Date.now() - ts.started_at) / 1000);
    const remaining = ts.remaining_at_start - elapsedSeconds;

    // Save paused state
    await setTimerState({
      is_running: 0,
      started_at: null,
      remaining_at_start: null,
      remaining_seconds: Math.max(0, remaining),
    });

    setIsRunning(false);
    setDisplayRemaining(Math.max(0, remaining));
    stopUiInterval();
  }

  async function reset() {
    const today = toDayKey(new Date());
    await setTimerState({
      day: today,
      remaining_seconds: goalSeconds,
      is_running: 0,
      started_at: null,
      remaining_at_start: null,
    });

    setIsRunning(false);
    setDisplayRemaining(goalSeconds);
    stopUiInterval();
  }

  async function completeToday() {
    // Stop timer and set remaining to zero
    const today = toDayKey(new Date());

    await setTimerState({
      day: today,
      remaining_seconds: 0,
      is_running: 0,
      started_at: null,
      remaining_at_start: null,
    });

    // Update session row: mark completed, set studied_seconds to goal
    await upsertSession({
      day: today,
      goal_seconds: goalSeconds,
      studied_seconds: goalSeconds,
      completed: 1,
      completed_at: Date.now(),
    });

    setIsRunning(false);
    setDisplayRemaining(0);
    stopUiInterval();

    onCompleted();
  }

  return {
    goalSeconds,
    displayRemaining,
    isRunning,
    start,
    pause,
    reset,
  };
}