import { useState } from 'react';
import { LayoutDashboard, Users, ReceiptText, Settings as SettingsIcon, GraduationCap } from 'lucide-react';
import { useApp } from './context/AppContext';
import { shift } from './lib/dates';
import { MonthNav } from './components/ui';
import Dashboard from './pages/Dashboard';
import Students from './pages/Students';
import Payments from './pages/Payments';
import Settings from './pages/Settings';

const TABS = [
  ['students', 'Students', Users],
  ['dashboard', 'Dashboard', LayoutDashboard],
  ['history', 'History', ReceiptText],
  ['settings', 'Settings', SettingsIcon],
] as const;

export default function App() {
  const { db, curKey, now, toastMsg } = useApp();
  const [tab, setTab] = useState<(typeof TABS)[number][0]>('students');
  const [viewKey, setViewKey] = useState(curKey);
  const minKey = db.payments.reduce((m, p) => (p.key < m ? p.key : m), curKey);
  const nav = <MonthNav viewKey={viewKey} setViewKey={setViewKey} curKey={curKey} minKey={minKey} shift={shift} />;
  const activeTitle = TABS.find(t => t[0] === tab)![1];

  return <div className="min-h-screen md:flex">
    <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200/80 bg-white px-4 py-5 md:flex">
      <div className="mb-8 flex items-center gap-3 px-2">
        <div className="grid h-10 w-10 place-items-center rounded-xl bg-teal-800 text-white shadow-sm"><GraduationCap size={21} /></div>
        <div><div className="font-bold text-slate-900">Tuition</div><div className="text-xs font-medium text-slate-500">Payment Tracker</div></div>
      </div>
      <nav className="space-y-1">
        {TABS.map(([k, title, Icon]) => <button key={k} onClick={() => setTab(k)} className={`flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-semibold transition ${tab === k ? 'bg-teal-800 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`}><Icon size={18} />{title}</button>)}
      </nav>
      <div className="mt-auto rounded-2xl border border-teal-100 bg-teal-50 p-4"><div className="text-xs font-medium text-teal-700">Today</div><div className="mt-1 text-sm font-bold text-teal-950">{now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' })}</div></div>
    </aside>

    <main className="mx-auto min-w-0 w-full max-w-6xl px-3 pb-20 pt-4 sm:px-6 md:px-8 md:pb-8 md:pt-7">
      <header className="mb-3 flex items-end justify-between sm:mb-5">
        <div><p className="mb-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-teal-700 sm:text-xs sm:tracking-[0.18em]">Tuition Tracker</p><h1 className="text-xl font-bold tracking-tight text-slate-950 sm:text-3xl">{activeTitle}</h1></div>
        <span className="hidden text-sm font-medium text-slate-500 sm:block">{now.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}</span>
      </header>
      {tab === 'dashboard' && <Dashboard viewKey={viewKey} nav={nav} />}
      {tab === 'students' && <Students />}
      {tab === 'history' && <Payments viewKey={viewKey} nav={nav} />}
      {tab === 'settings' && <Settings />}
    </main>

    <nav className="fixed bottom-0 inset-x-0 z-40 grid grid-cols-4 border-t border-slate-200 bg-white/95 px-1 backdrop-blur md:hidden" style={{ paddingBottom: 'env(safe-area-inset-bottom,0px)' }}>
      {TABS.map(([k, title, Icon]) => <button key={k} onClick={() => setTab(k)} className={`flex min-h-[56px] flex-col items-center justify-center gap-0.5 text-[10px] font-semibold ${tab === k ? 'text-teal-800' : 'text-slate-500'}`}><Icon size={18} /><span>{title}</span></button>)}
    </nav>

    {toastMsg && <div role="status" className={`fixed left-1/2 z-[60] -translate-x-1/2 rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-xl bottom-20 md:bottom-6 ${toastMsg.bad ? 'bg-red-600' : 'bg-slate-900'}`}>{toastMsg.t}</div>}
  </div>;
}
