import { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { getGroups, groupOf } from '../config/pricing';
import { statusOf } from '../lib/payment-status';
import { uid } from '../lib/dates';
import type { Student } from '../types';
import { Badge, Btn, Confirm, inp } from '../components/ui';
import StudentForm from '../components/StudentForm';
type Ask = { t: string; x: string; a: string; danger?: boolean; f: () => void };
export default function Students() {
  const { db, now, curKey, update, toast } = useApp();
  const [q, setQ] = useState(''), [lvl, setLvl] = useState('all'), [cat, setCat] = useState('all'), [st, setSt] = useState('all'), [arch, setArch] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(curKey);
  const [form, setForm] = useState<Student | {} | null>(null); const [ask, setAsk] = useState<Ask | null>(null);
  const rows = useMemo(() => {
    const pm = Object.fromEntries(db.payments.filter(p => p.key === selectedMonth).map(p => [p.studentId, p]));
    const qq = q.trim().toLowerCase();
    return db.students.filter(s => s.active !== arch).map(s => ({ s, p: pm[s.id] })).filter(({ s, p }) =>
      (!qq || s.name.toLowerCase().includes(qq) || s.phone.replace(/\s/g, '').includes(qq.replace(/\s/g, ''))) &&
      (lvl === 'all' || s.level === lvl) && (cat === 'all' || s.category === cat) && (st === 'all' || (p && statusOf(p, now) === st))
    ).sort((a, b) => a.s.name.localeCompare(b.s.name));
  }, [db, q, lvl, cat, st, arch, selectedMonth, now]);
  const groups = getGroups(db.settings);
  const setPaid = (student: Student, isPaid: boolean) => update(d => {
    const existing = d.payments.find(p => p.studentId === student.id && p.key === selectedMonth);
    if (existing) return { ...d, payments: d.payments.map(x => x.id === existing.id ? { ...x, isPaid, paidDate: isPaid ? new Date().toISOString() : null } : x) };
    if (!isPaid) return d;
    const [year, month] = selectedMonth.split('-').map(Number);
    return { ...d, payments: [...d.payments, { id: uid(), studentId: student.id, key: selectedMonth, year, month, amount: student.fee, isPaid: true, paidDate: new Date().toISOString() }] };
  });
  const monthLabel = new Date(+selectedMonth.slice(0, 4), +selectedMonth.slice(5) - 1).toLocaleString('en', { month: 'long', year: 'numeric' });
  const sel = 'min-h-[38px] flex-1 rounded-xl border border-slate-200 bg-white px-2 text-xs sm:text-sm';
  return <div className="space-y-3">
    <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-2">
      <span className="text-xs font-semibold text-slate-600 sm:text-sm">Payment month</span>
      <input aria-label="Payment month" className="ml-auto min-h-9 rounded-lg border border-slate-200 px-2 text-sm font-semibold text-slate-800" type="month" value={selectedMonth} onChange={e => e.target.value && setSelectedMonth(e.target.value)} />
    </div>
    <div className="flex gap-2"><input className={inp + ' !mt-0 flex-1'} placeholder="Search name or phone" value={q} onChange={e => setQ(e.target.value)} /><Btn v="solid" onClick={() => setForm({})}>+ Add</Btn></div>
    <div className="flex gap-2 flex-wrap">
      <select className={sel} value={lvl} onChange={e => setLvl(e.target.value)}><option value="all">All levels</option><option value="first">First</option><option value="second">Second</option></select>
      <select className={sel} value={cat} onChange={e => setCat(e.target.value)}><option value="all">All categories</option><option value="general">General</option><option value="private">Private</option></select>
      <select className={sel} value={st} onChange={e => setSt(e.target.value)}><option value="all">All statuses</option><option value="paid">Paid</option><option value="pending">Pending</option><option value="unpaid">Unpaid</option><option value="overdue">Overdue</option></select>
      <button className={sel} onClick={() => setArch(!arch)}>{arch ? 'Showing archived' : 'Show archived'}</button></div>
    {!rows.length && <p className="text-center text-slate-500 py-10">{db.students.length ? 'No students match these filters.' : 'No students yet. Tap Add.'}</p>}
    <div className="grid gap-2.5 sm:gap-3 md:grid-cols-2">{rows.map(({ s, p }) => <article key={s.id} className="rounded-2xl border border-slate-200/90 bg-white p-3.5 shadow-[0_2px_10px_rgba(15,23,42,.04)] sm:p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="truncate text-[15px] font-bold text-slate-900 sm:text-base">{s.name}</div>
          <a className="mt-1 inline-flex text-xs font-medium text-teal-700 sm:text-sm" href={'tel:' + s.phone} dir="ltr">{s.phone}</a>
        </div>
        {p ? <Badge s={statusOf(p, now)} /> : <span className="shrink-0 rounded-full bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-500">No record</span>}
      </div>
      <div className="mt-2 flex items-center gap-2 text-xs text-slate-500 sm:text-sm">
        <span className="min-w-0 truncate">{groups.find(g => g.id === groupOf(s, groups))?.label ?? 'Unassigned'}</span>
        <span className="h-1 w-1 shrink-0 rounded-full bg-slate-300" />
        <span className="shrink-0 font-semibold text-slate-700">{s.fee} EGP</span>
      </div>
      <div className="mt-3 rounded-xl bg-slate-50 px-3 py-2">
        <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">Paid months</div>
        {(() => {
          const paidMonths = db.payments.filter(x => x.studentId === s.id && x.isPaid).sort((a, b) => b.key.localeCompare(a.key));
          return paidMonths.length
            ? <div className="flex flex-wrap gap-1.5">{paidMonths.map(x => <span key={x.id} className="rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-700">{new Date(x.year, x.month - 1).toLocaleString('en', { month: 'short', year: 'numeric' })}</span>)}</div>
            : <div className="text-xs text-slate-500">No paid months yet</div>;
        })()}
      </div>
      <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto] gap-2">
        {p ? (p.isPaid
          ? <Btn className="h-9 min-h-9 !px-3" onClick={() => setAsk({ t: 'Undo payment?', x: `Mark ${s.name} as not paid for ${monthLabel}. The payment date will be cleared.`, a: 'Undo payment', f: () => setPaid(s, false) })}>Undo payment</Btn>
          : <Btn v="ok" className="h-9 min-h-9 !px-3" onClick={() => { setPaid(s, true); toast(s.name + ' marked as paid for ' + monthLabel); }}>Mark paid · {p.amount} EGP</Btn>)
          : <Btn v="ok" className="h-9 min-h-9 !px-3" onClick={() => { setPaid(s, true); toast(s.name + ' marked as paid for ' + monthLabel); }}>Mark paid · {s.fee} EGP</Btn>}
        <Btn className="h-9 min-h-9 !px-3" onClick={() => setForm(s)}>Edit</Btn>
      </div>
      <div className="mt-2 grid grid-cols-2 gap-2">
        <Btn className="h-9 min-h-9 !px-3" onClick={() => s.active ? setAsk({ t: 'Archive student?', x: `${s.name} will stop receiving new monthly records. Past payments stay.`, a: 'Archive', f: () => update(d => ({ ...d, students: d.students.map(x => x.id === s.id ? { ...x, active: false } : x) })) })
          : update(d => ({ ...d, students: d.students.map(x => x.id === s.id ? { ...x, active: true, from: curKey } : x) }))}>{s.active ? 'Archive' : 'Restore'}</Btn>
        <Btn v="ghost" className="h-9 min-h-9 !px-3 !text-red-600 hover:!bg-red-50" onClick={() => { const n = db.payments.filter(x => x.studentId === s.id).length; setAsk({ danger: true, t: 'Delete student?', x: n ? `${s.name} has ${n} payment record(s). Deleting removes them permanently. Archive instead to keep history.` : `Delete ${s.name} permanently?`, a: 'Delete', f: () => update(d => ({ ...d, students: d.students.filter(x => x.id !== s.id), payments: d.payments.filter(x => x.studentId !== s.id) })) }); }}>Delete</Btn>
      </div>
    </article>)}</div>
    {form && <StudentForm student={'id' in form ? form : null} onClose={() => setForm(null)} onSave={v => {
      if ('id' in form) {
        const id = form.id;
        update(d => ({
          ...d,
          students: d.students.map(x => x.id === id ? { ...x, ...v } : x),
          payments: d.payments.map(p => p.studentId === id && !p.isPaid && p.key >= curKey ? { ...p, amount: v.fee } : p),
        }));
      }
      else update(d => ({ ...d, students: [...d.students, { id: uid(), ...v, active: true, start: curKey, from: curKey }] }));
      toast('id' in form ? 'Student updated' : 'Student added'); setForm(null);
    }} />}
    {ask && <Confirm title={ask.t} text={ask.x} action={ask.a} danger={ask.danger} onNo={() => setAsk(null)} onYes={() => { ask.f(); setAsk(null); }} />}
  </div>;
}
