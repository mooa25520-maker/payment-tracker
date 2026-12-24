import type { GroupId, Payment } from '../types/index.ts';
export interface Totals { total: number; paid: number; unpaid: number; expected: number; collected: number }
const zero = (): Totals => ({ total: 0, paid: 0, unpaid: 0, expected: 0, collected: 0 });
export function summarize(recs: { p: Payment; group: GroupId }[], groupIds: GroupId[] = ['first', 'second-general', 'second-private']) {
  const groups: Record<GroupId, Totals> = Object.fromEntries(groupIds.map(id => [id, zero()]));
  const all = zero();
  for (const r of recs) {
    if (!groups[r.group]) groups[r.group] = zero();
  }
  for (const r of recs) for (const t of [groups[r.group], all]) {
    t.total++; t.expected += r.p.amount;
    if (r.p.isPaid) { t.paid++; t.collected += r.p.amount; } else t.unpaid++;
  }
  return { groups, all };
}
