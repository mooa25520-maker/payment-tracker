import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { Student } from '../types';
import { feeFor } from '../config/pricing';
import { Btn, Modal, inp } from './ui';
import { useApp } from '../context/AppContext';
const schema = z.object({
  name: z.string().trim().min(2, 'Enter the student name.'),
  phone: z.string().refine(v => /^\d{8,15}$/.test(v.replace(/[\s\-+()]/g, '')), 'Enter a valid phone number.'),
  level: z.enum(['first', 'second']), category: z.enum(['general', 'private']),
});
type F = z.infer<typeof schema>;
export type StudentInput = F & { fee: number };
export default function StudentForm({ student, onSave, onClose }: { student: Student | null; onSave: (v: StudentInput) => void; onClose: () => void }) {
  const { db } = useApp();
  const { register, handleSubmit, watch, formState: { errors } } = useForm<F>({ resolver: zodResolver(schema), defaultValues: student ?? { name: '', phone: '', level: 'first', category: 'general' } });
  const level = watch('level'); const category = level === 'first' ? 'general' : watch('category');
  const fee = feeFor(level, category);
  return <Modal title={student ? 'Edit student' : 'Add student'} onClose={onClose}>
    <form onSubmit={handleSubmit(v => onSave({ ...v, category, name: v.name.trim(), fee }))} noValidate className="space-y-3.5">
      <label className="block text-sm font-semibold text-slate-700">
        Student name
        <input className={inp + ' placeholder:text-slate-400'} placeholder="Enter student name" {...register('name')} />
        {errors.name && <span className="mt-1 block text-xs font-medium text-red-600">{errors.name.message}</span>}
      </label>
      <label className="block text-sm font-semibold text-slate-700">
        Parent phone
        <input className={inp + ' placeholder:text-slate-400'} placeholder="e.g. 0500000000" inputMode="tel" dir="ltr" {...register('phone')} />
        {errors.phone && <span className="mt-1 block text-xs font-medium text-red-600">{errors.phone.message}</span>}
      </label>
      <label className="block text-sm font-semibold text-slate-700">
        Educational level
        <select className={inp + ' cursor-pointer appearance-none'} {...register('level')}>
          <option value="first">First Secondary</option>
          <option value="second">Second Secondary</option>
        </select>
      </label>
      {level === 'second' && <label className="block text-sm font-semibold text-slate-700">
        Category
        <select className={inp + ' cursor-pointer appearance-none'} {...register('category')}>
          <option value="general">General</option>
          <option value="private">Private</option>
        </select>
      </label>}
      {student && <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3">
        <div className="mb-2 text-sm font-semibold text-slate-700">Paid months</div>
        {(() => {
          const paidMonths = db.payments.filter(p => p.studentId === student.id && p.isPaid).sort((a, b) => b.key.localeCompare(a.key));
          return paidMonths.length
            ? <div className="flex flex-wrap gap-1.5">{paidMonths.map(p => <span key={p.id} className="rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-700">{new Date(p.year, p.month - 1).toLocaleString('en', { month: 'short', year: 'numeric' })}</span>)}</div>
            : <p className="text-xs text-slate-500">No paid months yet</p>;
        })()}
      </div>}
      <div className="grid grid-cols-2 gap-2 pt-1">
        <Btn type="button" className="h-11" onClick={onClose}>Cancel</Btn>
        <Btn v="solid" type="submit" className="h-11">{student ? 'Save changes' : 'Add student'}</Btn>
      </div>
    </form></Modal>;
}
