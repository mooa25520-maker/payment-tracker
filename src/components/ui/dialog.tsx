import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { cn } from '../../lib/utils';

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;
export function DialogContent({ className, title, children, onClose }: { className?: string; title: string; children: React.ReactNode; onClose: () => void }) {
  return <DialogPrimitive.Portal><DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-slate-950/45 backdrop-blur-sm" />
    <DialogPrimitive.Content onEscapeKeyDown={onClose} onPointerDownOutside={onClose} aria-describedby={undefined} className={cn('fixed z-50 bottom-0 left-0 right-0 max-h-[88vh] overflow-y-auto rounded-t-[24px] border-t border-slate-200 bg-white px-4 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-4 shadow-[0_-12px_40px_rgba(15,23,42,.18)] sm:bottom-auto sm:left-1/2 sm:right-auto sm:top-1/2 sm:max-h-[90vh] sm:w-[28rem] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-2xl sm:border sm:p-5', className)}>
      <div className="mb-3 flex items-center justify-between"><DialogPrimitive.Title className="text-lg font-bold tracking-tight text-slate-950 sm:text-xl">{title}</DialogPrimitive.Title><button type="button" onClick={onClose} aria-label="Close" className="grid h-8 w-8 place-items-center rounded-full border border-slate-200 bg-slate-50 text-slate-500 transition hover:bg-slate-100"><X size={16} /></button></div>{children}
    </DialogPrimitive.Content></DialogPrimitive.Portal>;
}
