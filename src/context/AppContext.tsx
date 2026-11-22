import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Db } from '../types';
import { load, save, emptyDb } from '../lib/storage';
import { generate } from '../lib/monthly-payments';
import { keyOf } from '../lib/dates';

interface Ctx {
  db: Db; now: Date; curKey: string; toastMsg: { t: string; bad?: boolean } | null;
  update: (fn: (d: Db) => Db) => void; replace: (d: Db) => void; reset: () => void; toast: (t: string, bad?: boolean) => void;
}
const C = createContext<Ctx>(null!);
export const useApp = () => useContext(C);

export function AppProvider({ children }: { children: ReactNode }) {
  const [db, setDb] = useState<Db>(() => generate(load(), new Date()));
  const [now, setNow] = useState(new Date());
  const [toastMsg, setToast] = useState<Ctx['toastMsg']>(null);
  const toast = (t: string, bad?: boolean) => { setToast({ t, bad }); setTimeout(() => setToast(null), 3500); };
  useEffect(() => { if (!save(db)) toast('Could not save. Export a backup.', true); }, [db]);
  useEffect(() => {
    const i = setInterval(() => { const n = new Date(); setNow(n); setDb(d => generate(d, n)); }, 60000);
    return () => clearInterval(i);
  }, []);
  const value = useMemo<Ctx>(() => ({
    db, now, curKey: keyOf(now), toastMsg, toast,
    update: fn => setDb(d => generate(fn(d), new Date())),
    replace: d => setDb(generate(d, new Date())),
    reset: () => setDb(emptyDb()),
  }), [db, now, toastMsg]);
  return <C.Provider value={value}>{children}</C.Provider>;
}
