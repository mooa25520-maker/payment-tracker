import type { Db, Payment } from '../types/index.ts';
import { keyOf, shift, uid } from './dates.ts';
/** Adds missing records for active students up to the current month. Returns the same object if nothing was added. */
export function generate(db: Db, now: Date): Db {
  const cur = keyOf(now);
  const have = new Set(db.payments.map(p => `${p.studentId}|${p.key}`));
  const add: Payment[] = [];
  for (const s of db.students) {
    if (!s.active) continue;
    let k = s.from > s.start ? s.from : s.start;
    while (k <= cur) {
      const u = `${s.id}|${k}`;
      if (!have.has(u)) {
        have.add(u);
        const [year, month] = k.split('-').map(Number);
        add.push({ id: uid(), studentId: s.id, key: k, year, month, amount: s.fee, isPaid: false, paidDate: null });
      }
      k = shift(k, 1);
    }
  }
  return add.length ? { ...db, payments: [...db.payments, ...add] } : db;
}
