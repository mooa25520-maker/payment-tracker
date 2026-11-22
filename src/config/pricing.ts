import type { Category, GroupId, Level, Student } from '../types/index.ts';
export const PRICING: Record<GroupId, { label: string; fee: number }> = {
  'first': { label: 'First Secondary', fee: 200 },
  'second-general': { label: 'Second Secondary · General', fee: 250 },
  'second-private': { label: 'Second Secondary · Private', fee: 550 },
};
export const groupOf = (s: Pick<Student, 'level' | 'category'>): GroupId =>
  s.level === 'first' ? 'first' : (`second-${s.category}` as GroupId);
export const feeFor = (level: Level, category: Category): number =>
  PRICING[groupOf({ level, category })].fee;
