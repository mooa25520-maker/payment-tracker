import type { ReactNode } from 'react';
import type { Status } from '../types';
import { cn } from '../lib/utils';
import { Button, type ButtonProps } from './ui/button';
import { Dialog } from '@radix-ui/react-dialog';
import { DialogContent } from './ui/dialog';

export { Card, CardHeader, CardContent } from './ui/card';
export { Button } from './ui/button';
export const Btn = ({ v = 'soft', className = '', ...p }: ButtonProps & { v?: 'solid' | 'soft' | 'danger' | 'ghost' | 'ok' }) => {
  const variant = v === 'solid' ? 'default' : v === 'danger' ? 'destructive' : v === 'ok' ? 'success' : v === 'ghost' ? 'ghost' : 'secondary';
  return <Button {...p} variant={variant} className={className} />;
};

const S: Record<Status, [string, string]> = {
  paid: ['Paid', 'border-emerald-200 bg-emerald-50 text-emerald-700'],
  pending: ['Pending', 'border-slate-200 bg-slate-100 text-slate-700'],
  unpaid: ['Unpaid', 'border-amber-200 bg-amber-50 text-amber-700'],
  overdue: ['Overdue', 'border-red-200 bg-red-50 text-red-700'],
};
export const Badge = ({ s }: { s: Status }) => <span className={cn('inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold', S[s][1])}>{S[s][0]}</span>;
export const inp = 'mt-1 w-full min-h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm shadow-sm outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15 sm:min-h-11 sm:text-[15px]';

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return <Dialog open onOpenChange={open => !open && onClose()}><DialogContent title={title} onClose={onClose}>{children}</DialogContent></Dialog>;
}
export const Confirm = ({ title, text, action, danger, onYes, onNo }: { title: string; text: string; action: string; danger?: boolean; onYes: () => void; onNo: () => void }) =>
  <Modal title={title} onClose={onNo}><p className="mb-6 text-sm leading-6 text-slate-600">{text}</p><div className="flex justify-end gap-2"><Btn onClick={onNo}>Cancel</Btn><Btn v={danger ? 'danger' : 'solid'} onClick={onYes}>{action}</Btn></div></Modal>;
export const MonthNav = ({ viewKey, setViewKey, curKey, minKey, shift }: { viewKey: string; setViewKey: (k: string) => void; curKey: string; minKey: string; shift: (k: string, n: number) => string }) =>
  <div className="flex w-fit items-center rounded-xl border border-slate-200 bg-white p-0.5 shadow-sm">
    <Button variant="ghost" size="icon" className="h-9 w-9" disabled={viewKey <= minKey} onClick={() => setViewKey(shift(viewKey, -1))} aria-label="Previous month">‹</Button>
    <input
      aria-label="Dashboard month"
      type="month"
      value={viewKey}
      min={minKey}
      onChange={e => e.target.value && setViewKey(e.target.value)}
      className="min-h-9 w-[8.5rem] rounded-lg border-0 bg-transparent px-2 text-center text-xs font-semibold text-slate-800 outline-none sm:w-[10.5rem] sm:text-sm"
    />
    <Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => setViewKey(shift(viewKey, 1))} aria-label="Next month">›</Button>
  </div>;
