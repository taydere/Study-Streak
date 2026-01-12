import { runSql } from "./database";

export async function initDb() {
  await runSql(`
    CREATE TABLE IF NOT EXISTS study_sessions (
      day TEXT PRIMARY KEY,
      goal_seconds INTEGER,
      studied_seconds INTEGER,
      completed INTEGER,
      completed_at INTEGER
    );
  `);

  await runSql(`
    CREATE TABLE IF NOT EXISTS timer_state (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      day TEXT,
      remaining_seconds INTEGER,
      is_running INTEGER,
      started_at INTEGER,
      remaining_at_start INTEGER
    );
  `);

  await runSql(`
    INSERT OR IGNORE INTO timer_state
    (id, day, remaining_seconds, is_running)
    VALUES (1, '1970-01-01', 3600, 0);
  `);
}
