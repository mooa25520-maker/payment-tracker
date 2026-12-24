import type { ReactNode } from 'react';
import { useApp } from '../context/AppContext';
import { getGroups, groupOf } from '../config/pricing';
import { statusOf } from '../lib/payment-status';
import { summarize } from '../lib/calculations';
import { Badge } from '../components/ui';
export function useMonthRecs(viewKey: string) {
  const { db, curKey } = useApp();
  const groups = getGroups(db.settings);
  const byId = Object.fromEntries(db.students.map(s => [s.id, s]));
  const real = db.payments.filter(p => p.key === viewKey && byId[p.studentId]).map(p => ({ p, name: byId[p.studentId].name, group: groupOf(byId[p.studentId], groups) }));
  if (viewKey <= curKey) return real;

  const realStudentIds = new Set(real.map(r => r.p.studentId));
  const [year, month] = viewKey.split('-').map(Number);
  const future = db.students
    .filter(s => s.active && viewKey >= (s.from > s.start ? s.from : s.start) && !realStudentIds.has(s.id))
    .map(s => ({
      p: { id: `future-${s.id}-${viewKey}`, studentId: s.id, key: viewKey, year, month, amount: s.fee, isPaid: false, paidDate: null },
      name: s.name,
      group: groupOf(s, groups),
    }));
  return [...real, ...future];
}
export default function Payments({ viewKey, nav }: { viewKey: string; nav: ReactNode }) {
  const { now, db } = useApp();
  const recs = useMonthRecs(viewKey);
  const { all } = summarize(recs, getGroups(db.settings).map(g => g.id));
  const sorted = [...recs].sort((a, b) => a.name.localeCompare(b.name));
  return <div className="space-y-3 sm:space-y-4">{nav}
    <div className="grid grid-cols-3 gap-2 text-center sm:gap-3">{[['Collected', all.collected + ' EGP'], ['Expected', all.expected + ' EGP'], ['Paid', `${all.paid} / ${all.total}`]].map(([t, v]) =>
      <div key={t} className="rounded-2xl border border-slate-200/80 bg-white p-3 shadow-sm sm:p-5"><div className="text-xs font-medium text-slate-500">{t}</div><div className="mt-1 text-sm font-bold text-slate-900 sm:text-lg">{v}</div></div>)}</div>
    {!sorted.length && <p className="py-10 text-center text-sm text-slate-500">No payment records for this month.</p>}
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">{sorted.map(r => <div key={r.p.id} className="flex justify-between gap-2 border-b border-slate-100 p-4 last:border-0">
      <div><div className="font-semibold text-slate-900">{r.name}</div><div className="mt-1 text-xs text-slate-500">{r.p.amount} EGP{r.p.paidDate ? ' · paid ' + new Date(r.p.paidDate).toLocaleDateString('en-GB') : ''}</div></div>
      <Badge s={statusOf(r.p, now)} /></div>)}</div></div>;
}
