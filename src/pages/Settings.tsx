import { useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { exportJson, importJson } from '../lib/backup';
import type { Db } from '../types';
import { Btn, Confirm, Modal, inp } from '../components/ui';
export default function Settings() {
  const { db, replace, reset, toast } = useApp();
  const [out, setOut] = useState(''), [paste, setPaste] = useState(''), [pending, setPending] = useState<Db | null>(null), [rst, setRst] = useState(false), [word, setWord] = useState('');
  const file = useRef<HTMLInputElement>(null);
  const parse = (t: string) => { const r = importJson(t); r.db ? setPending(r.db) : toast('Import failed: ' + r.error, true); };
  const doExport = () => {
    const json = exportJson(db); setOut(json);
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
    a.download = `student-payments-backup-${new Date().toISOString().slice(0, 10)}.json`; a.click(); toast('Backup exported');
  };
  const box = 'rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5';
  return <div className="space-y-4">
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
