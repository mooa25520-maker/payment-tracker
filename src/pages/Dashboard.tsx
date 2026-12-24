import type { ReactNode } from 'react';
import { Users, CircleDollarSign, UserCheck, UserX } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getGroups } from '../config/pricing';
import { summarize } from '../lib/calculations';
import { useMonthRecs } from './Payments';
import { Card, CardContent, CardHeader } from '../components/ui';

export default function Dashboard({ viewKey, nav }: { viewKey: string; nav: ReactNode }) {
  const { db } = useApp();
  const recs = useMonthRecs(viewKey);
  const allGroups = getGroups(db.settings);
  const { groups, all } = summarize(recs, allGroups.map(g => g.id));
  const pct = all.expected ? Math.round(all.collected / all.expected * 100) : 0;
  const stats = [
    ['All students', db.students.length, Users],
    ['Paid', all.paid, UserCheck],
    ['Unpaid', all.unpaid, UserX],
  ] as const;

  return <div className="space-y-3 sm:space-y-5">{nav}
    <Card className="relative overflow-hidden border-teal-900 bg-teal-900 text-white shadow-lg">
      <div className="absolute -right-12 -top-16 h-48 w-48 rounded-full bg-white/5" />
      <CardContent className="relative p-4 sm:p-7">
        <div className="flex items-start justify-between"><div><div className="text-xs font-medium text-teal-100 sm:text-sm">Collected this month</div><div className="mt-1 text-3xl font-bold tracking-tight sm:mt-2 sm:text-5xl">{all.collected.toLocaleString()} <span className="text-base text-teal-200 sm:text-xl">EGP</span></div></div><div className="hidden h-12 w-12 place-items-center rounded-2xl bg-white/10 sm:grid"><CircleDollarSign size={24} /></div></div>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-teal-950/50 sm:mt-6 sm:h-2.5"><div className="h-full rounded-full bg-amber-400 transition-all" style={{ width: `${pct}%` }} /></div>
        <div className="mt-2 flex justify-between text-xs sm:mt-3 sm:text-sm"><span className="text-teal-100">{pct}% collected</span><span className="font-semibold text-teal-50">{all.expected.toLocaleString()} EGP expected</span></div>
      </CardContent>
    </Card>

    <div className="grid grid-cols-3 gap-2 sm:gap-3">{stats.map(([title, value, Icon]) => <Card key={title}><CardContent className="p-2.5 sm:p-5"><div className="mb-2 hidden h-9 w-9 place-items-center rounded-xl bg-slate-100 text-slate-600 sm:grid"><Icon size={18} /></div><div className="truncate text-[10px] font-medium text-slate-500 sm:text-sm">{title}</div><div className="mt-0.5 text-xl font-bold text-slate-900 sm:mt-1 sm:text-3xl">{value}</div></CardContent></Card>)}</div>

    <div className="grid gap-2 sm:gap-4 lg:grid-cols-3">{allGroups.map(group => { const x = groups[group.id] ?? { total: 0, paid: 0, unpaid: 0, expected: 0, collected: 0 }; return <Card key={group.id} className="overflow-hidden">
      <CardHeader><div className="flex items-center justify-between"><div><div className="font-bold text-slate-900">{group.label}</div><div className="mt-1 text-xs text-slate-500">{group.fee} EGP / month</div></div><span className="rounded-lg bg-teal-50 px-2 py-1 text-xs font-bold text-teal-800">{x.total} students</span></div></CardHeader>
      <CardContent className="pt-2"><dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm"><dt className="text-slate-500">Paid</dt><dd className="text-right font-semibold text-emerald-700">{x.paid}</dd><dt className="text-slate-500">Unpaid</dt><dd className="text-right font-semibold text-amber-700">{x.unpaid}</dd><dt className="text-slate-500">Expected</dt><dd className="text-right font-semibold">{x.expected.toLocaleString()} EGP</dd><dt className="text-slate-500">Collected</dt><dd className="text-right font-bold text-teal-800">{x.collected.toLocaleString()} EGP</dd></dl></CardContent>
    </Card>; })}</div>
    {!db.students.length && <Card><CardContent className="py-10 text-center text-sm text-slate-500">No students yet. Add one from the Students tab.</CardContent></Card>}
  </div>;
}
