import type { Db } from '../types/index.ts';
import { parseDb } from './storage.ts';
export const exportJson = (db: Db) => JSON.stringify({ ...db, exportedAt: new Date().toISOString() }, null, 2);
export function importJson(text: string): { db?: Db; error?: string } {
  try { return parseDb(JSON.parse(text)); } catch { return { error: 'This file is not valid JSON.' }; }
}
