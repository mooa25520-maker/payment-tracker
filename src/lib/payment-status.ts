import type { Payment, Status } from '../types/index.ts';
import { keyOf } from './dates.ts';
/** Computed on demand, never stored. */
export function statusOf(p: Pick<Payment, 'key' | 'isPaid'>, now: Date): Status {
  if (p.isPaid) return 'paid';
  if (p.key < keyOf(now)) return 'overdue';
  const d = now.getDate();
  return d >= 10 ? 'overdue' : d >= 5 ? 'unpaid' : 'pending';
}
