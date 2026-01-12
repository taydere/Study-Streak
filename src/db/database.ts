import { openDatabaseAsync, SQLiteDatabase } from "expo-sqlite";

let dbPromise: Promise<SQLiteDatabase> | null = null;

async function getDb(): Promise<SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = openDatabaseAsync("study_streak.db");
  }
  return dbPromise;
}

export async function runSql(sql: string, params: any[] = []): Promise<void> {
  const db = await getDb();
  if (params.length > 0) {
    const statement = await db.prepareAsync(sql);
    try {
      await statement.executeAsync(params);
    } finally {
      await statement.finalizeAsync();
    }
  } else {
    await db.execAsync(sql);
  }
}

export async function getAllSql<T = any>(sql: string, params: any[] = []): Promise<T[]> {
  const db = await getDb();
  const statement = await db.prepareAsync(sql);
  try {
    const result = await statement.executeAsync<T>(params);
    return await result.getAllAsync();
  } finally {
    await statement.finalizeAsync();
  }
}

export async function getFirstSql<T = any>(sql: string, params: any[] = []): Promise<T | null> {
  const rows = await getAllSql<T>(sql, params);
  return rows.length ? rows[0] : null;
}
