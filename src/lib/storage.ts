import { z } from 'zod';
import type { Db } from '../types/index.ts';
export const KEY = 'spt:data';
export const VERSION = 1;
const month = z.string().regex(/^\d{4}-\d{2}$/);
export const DbSchema = z.object({
  version: z.number().optional(),
  students: z.array(z.object({
    id: z.string().min(1), name: z.string().trim().min(1), phone: z.string(),
    level: z.enum(['first', 'second']), category: z.enum(['general', 'private']),
    fee: z.number().min(0), active: z.boolean(), start: month, from: month,
    groupId: z.string().optional(),
  })),
  payments: z.array(z.object({
    id: z.string().min(1), studentId: z.string(), key: month, year: z.number(), month: z.number(),
    amount: z.number(), isPaid: z.boolean(), paidDate: z.string().nullable(),
  })),
  settings: z.record(z.unknown()).optional(),
}).superRefine((d, ctx) => {
  const ids = new Set<string>(); const pids = new Set<string>(); const seen = new Set<string>();
  const bad = (m: string) => ctx.addIssue({ code: 'custom', message: m });
  for (const s of d.students) { if (ids.has(s.id)) bad(`Duplicate student ID ${s.id}`); ids.add(s.id); }
  for (const p of d.payments) {
    if (pids.has(p.id)) bad(`Duplicate payment ID ${p.id}`); pids.add(p.id);
    if (!ids.has(p.studentId)) bad('Payment refers to an unknown student');
    const u = `${p.studentId}|${p.key}`;
    if (seen.has(u)) bad('Duplicate payment for the same student and month'); seen.add(u);
  }
});
export const emptyDb = (): Db => ({ version: VERSION, students: [], payments: [], settings: {} });
export function parseDb(data: unknown): { db?: Db; error?: string } {
  const r = DbSchema.safeParse(data);
  if (!r.success) return { error: r.error.issues[0].message };
  return { db: { ...emptyDb(), ...r.data, settings: r.data.settings ?? {}, version: VERSION } as Db };
}
export function load(store: Storage = localStorage): Db {
  try {
    const raw = store.getItem(KEY);
    if (!raw) return emptyDb();
    const r = parseDb(JSON.parse(raw));
    if (r.db) return r.db;
    store.setItem(KEY + ':corrupt', raw);
  } catch { /* fall through */ }
  return emptyDb();
}
export function save(db: Db, store: Storage = localStorage): boolean {
  try { store.setItem(KEY, JSON.stringify(db)); return true; } catch { return false; }
}
