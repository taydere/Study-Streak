import { getFirstSql, runSql } from "./database";

export interface TimerState {
  id: number;
  day: string;
  remaining_seconds: number;
  is_running: number;
  started_at: number | null;
  remaining_at_start: number | null;
}

export interface TimerStateUpdate {
  day?: string;
  remaining_seconds?: number;
  is_running?: number;
  started_at?: number | null;
  remaining_at_start?: number | null;
}

export async function getTimerState(): Promise<TimerState> {
  const row = await getFirstSql<TimerState>(
    "SELECT * FROM timer_state WHERE id = 1"
  );
  if (!row) {
    throw new Error("Timer state not found");
  }
  return row;
}

export async function setTimerState(update: TimerStateUpdate): Promise<void> {
  const fields: string[] = [];
  const values: any[] = [];

  if (update.day !== undefined) {
    fields.push("day = ?");
    values.push(update.day);
  }
  if (update.remaining_seconds !== undefined) {
    fields.push("remaining_seconds = ?");
    values.push(update.remaining_seconds);
  }
  if (update.is_running !== undefined) {
    fields.push("is_running = ?");
    values.push(update.is_running);
  }
  if (update.started_at !== undefined) {
    fields.push("started_at = ?");
    values.push(update.started_at);
  }
  if (update.remaining_at_start !== undefined) {
    fields.push("remaining_at_start = ?");
    values.push(update.remaining_at_start);
  }

  if (fields.length === 0) {
    return;
  }

  await runSql(
    `UPDATE timer_state SET ${fields.join(", ")} WHERE id = 1`,
    values
  );
}
