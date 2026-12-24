import { useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { exportJson, importJson } from '../lib/backup';
import type { Db } from '../types';
import { Btn, Confirm, Modal, inp } from '../components/ui';
import { getGroups, groupOf } from '../config/pricing';
import type { Group } from '../types';
export default function Settings() {
  const { db, curKey, update, replace, reset, toast } = useApp();
  const [out, setOut] = useState(''), [paste, setPaste] = useState(''), [pending, setPending] = useState<Db | null>(null), [rst, setRst] = useState(false), [word, setWord] = useState('');
  const [name, setName] = useState(''), [fee, setFee] = useState('');
  const [editing, setEditing] = useState<Group | null>(null);
  const groups = getGroups(db.settings);
  const file = useRef<HTMLInputElement>(null);
  const parse = (t: string) => { const r = importJson(t); r.db ? setPending(r.db) : toast('Import failed: ' + r.error, true); };
  const doExport = () => {
    const json = exportJson(db); setOut(json);
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
    a.download = `student-payments-backup-${new Date().toISOString().slice(0, 10)}.json`; a.click(); toast('Backup exported');
  };
  const box = 'rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5';
  const saveGroup = () => {
    const label = name.trim();
    const monthlyFee = Number(fee);
    if (!label || !Number.isFinite(monthlyFee) || monthlyFee < 0) { toast('Enter a group name and valid monthly fee.', true); return; }
    update(d => {
      const current = getGroups(d.settings);
      const id = editing?.id ?? `custom-${Date.now().toString(36)}`;
      const nextGroups = editing
        ? current.map(g => g.id === id ? { id, label, fee: monthlyFee } : g)
        : [...current, { id, label, fee: monthlyFee }];
      const students = d.students.map(s => {
        const belongsToGroup = s.groupId ? s.groupId === id : groupOf(s, current) === id;
        return belongsToGroup
          ? { ...s, fee: monthlyFee, category: id === 'second-private' ? 'private' as const : s.category, level: id === 'first' ? 'first' as const : s.level }
          : s;
      });
      const payments = d.payments.map(p => {
        if (p.isPaid || p.key < curKey) return p;
        const originalStudent = d.students.find(s => s.id === p.studentId);
        const belongsToGroup = originalStudent
          ? (originalStudent.groupId ? originalStudent.groupId === id : groupOf(originalStudent, current) === id)
          : false;
        return belongsToGroup ? { ...p, amount: monthlyFee } : p;
      });
      return { ...d, students, payments, settings: { ...d.settings, groups: nextGroups } };
    });
    setName(''); setFee(''); setEditing(null);
    toast(editing ? 'Group updated' : 'Group added');
  };
  return <div className="space-y-4">
    <section className={box}>
      <h2 className="font-semibold mb-1">Groups</h2>
      <p className="text-sm text-slate-500 mb-3">Add a new group and set its monthly fee.</p>
      <div className="mb-3 space-y-2">{groups.map(g => <div key={g.id} className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm">
        <span className="min-w-0 flex-1 truncate font-medium">{g.label}</span>
        <span className="shrink-0 font-bold text-slate-700">{g.fee} EGP/month</span>
        <button type="button" className="shrink-0 text-teal-700" onClick={() => { setEditing(g); setName(g.label); setFee(String(g.fee)); }}>Edit</button>
      </div>)}</div>
      <div className="grid gap-2 sm:grid-cols-[1fr_180px_auto]">
        <input className={inp} value={name} onChange={e => setName(e.target.value)} placeholder="Group name" />
        <input className={inp} value={fee} onChange={e => setFee(e.target.value)} placeholder="Monthly fee" type="number" min="0" />
        <Btn v="solid" onClick={saveGroup}>{editing ? 'Save' : 'Add group'}</Btn>
      </div>
      {editing && <button type="button" className="mt-2 text-xs font-semibold text-slate-500" onClick={() => { setEditing(null); setName(''); setFee(''); }}>Cancel edit</button>}
    </section>
    <section className={box}><h2 className="font-semibold mb-1">Export backup</h2><p className="text-sm text-slate-500 mb-3">Data lives only in this browser. Export regularly.</p>
      <Btn v="solid" onClick={doExport}>Export backup</Btn>{out && <textarea readOnly value={out} className="mt-3 w-full h-28 text-xs font-mono rounded-xl border p-2" />}</section>
    <section className={box}><h2 className="font-semibold mb-1">Import backup</h2>
      <input ref={file} type="file" accept=".json,application/json" className="text-sm mb-3" onChange={e => { const f = e.target.files?.[0]; if (!f) return; const r = new FileReader(); r.onload = () => parse(String(r.result)); r.readAsText(f); e.target.value = ''; }} />
      <textarea value={paste} onChange={e => setPaste(e.target.value)} placeholder="Or paste backup JSON" className="w-full h-24 text-xs font-mono rounded-xl border p-2" />
      <Btn className="mt-2" disabled={!paste.trim()} onClick={() => parse(paste)}>Import pasted data</Btn></section>
    <section className={box + ' !border-red-200'}><h2 className="font-semibold text-red-700 mb-1">Reset all data</h2><p className="text-sm text-slate-500 mb-3">Deletes every student and payment.</p><Btn v="danger" onClick={() => { setWord(''); setRst(true); }}>Reset everything</Btn></section>
    {pending && <Confirm title="Replace current data?" text={`Replace all data with ${pending.students.length} students and ${pending.payments.length} payments from the backup?`} action="Replace data" danger onNo={() => setPending(null)} onYes={() => { replace(pending); setPending(null); setPaste(''); toast('Backup imported'); }} />}
    {rst && <Modal title="Reset all data?" onClose={() => setRst(false)}><p className="text-sm mb-3">This cannot be undone. Type <b>RESET</b> to confirm.</p><input className={inp + ' mb-4'} value={word} onChange={e => setWord(e.target.value)} />
      <div className="flex gap-2 justify-end"><Btn onClick={() => setRst(false)}>Cancel</Btn><Btn v="danger" disabled={word !== 'RESET'} onClick={() => { reset(); setRst(false); toast('All data reset'); }}>Delete everything</Btn></div></Modal>}
  </div>;
}
