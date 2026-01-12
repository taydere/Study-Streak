import { getAllSql, getFirstSql, runSql } from "./database";

export interface Session {
  day: string;
  goal_seconds: number;
  studied_seconds: number;
  completed: number;
  completed_at: number | null;
}

export interface SessionUpdate {
  day: string;
  goal_seconds: number;
  studied_seconds: number;
  completed: number;
  completed_at: number | null;
}

export async function getSessionByDay(day: string): Promise<Session | null> {
  return getFirstSql<Session>("SELECT * FROM study_sessions WHERE day = ?", [day]);
}

export async function upsertSession(session: SessionUpdate): Promise<void> {
  await runSql(
    `INSERT INTO study_sessions (day, goal_seconds, studied_seconds, completed, completed_at)
     VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(day) DO UPDATE SET
       goal_seconds = excluded.goal_seconds,
       studied_seconds = excluded.studied_seconds,
       completed = excluded.completed,
       completed_at = excluded.completed_at`,
    [
      session.day,
      session.goal_seconds,
      session.studied_seconds,
      session.completed,
      session.completed_at,
    ]
  );
}

export async function getAllCompletedDays(): Promise<string[]> {
  const rows = await getAllSql<Session>(
    "SELECT day FROM study_sessions WHERE completed = 1 ORDER BY day"
  );
  return rows.map((row) => row.day);
}

export interface Totals {
  totalCompletedDays: number;
}

export async function getTotals(): Promise<Totals> {
  const rows = await getAllSql<{ count: number }>(
    "SELECT COUNT(*) as count FROM study_sessions WHERE completed = 1"
  );
  return {
    totalCompletedDays: rows[0]?.count || 0,
  };
}
