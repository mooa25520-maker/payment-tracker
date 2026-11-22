import type { MonthKey } from '../types/index.ts';
const pad = (n: number) => String(n).padStart(2, '0');
export const keyOf = (d: Date): MonthKey => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
export const shift = (k: MonthKey, n: number): MonthKey => {
  const [y, m] = k.split('-').map(Number);
  return keyOf(new Date(y, m - 1 + n, 1));
};
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
