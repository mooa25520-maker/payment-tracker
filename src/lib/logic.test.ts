import { describe, it, expect } from 'vitest';
import { generate } from './monthly-payments.ts';
import { statusOf } from './payment-status.ts';
import { summarize } from './calculations.ts';
import { importJson, exportJson } from './backup.ts';
import { emptyDb, load, save } from './storage.ts';
import { feeFor, groupOf } from '../config/pricing.ts';
import type { Db, Student } from '../types/index.ts';

const stu = (o: Partial<Student> = {}): Student => ({ id: 's1', name: 'Ahmed', phone: '01012345678', level: 'first', category: 'general', fee: 200, active: true, start: '2026-11', from: '2026-11', ...o });
const dbWith = (students: Student[]): Db => ({ ...emptyDb(), students });
const mem = (): Storage => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); } } as unknown as Storage; };

describe('fees', () => {
  it('assigns the right fee', () => {
    expect(feeFor('first', 'private')).toBe(200);
    expect(feeFor('second', 'general')).toBe(250);
    expect(feeFor('second', 'private')).toBe(550);
    expect(groupOf({ level: 'first', category: 'private' })).toBe('first');
  });
});
describe('monthly generation', () => {
  it('starts at registration month, not earlier', () => {
    const d = generate(dbWith([stu()]), new Date(2026, 10, 20));
    expect(d.payments).toHaveLength(1);
    expect(d.payments[0].key).toBe('2026-11');
  });
  it('creates one record per month up to now, none in the future', () => {
    const d = generate(dbWith([stu({ start: '2026-09', from: '2026-09' })]), new Date(2026, 10, 3));
    expect(d.payments.map(p => p.key)).toEqual(['2026-09', '2026-10', '2026-11']);
  });
  it('is idempotent and never duplicates', () => {
    const a = generate(dbWith([stu()]), new Date(2026, 10, 20));
    expect(generate(a, new Date(2026, 10, 25))).toBe(a);
  });
  it('skips inactive students', () => {
    expect(generate(dbWith([stu({ active: false })]), new Date(2026, 10, 20)).payments).toHaveLength(0);
  });
  it('keeps old amounts when the fee changes', () => {
    const a = generate(dbWith([stu({ start: '2026-10', from: '2026-10' })]), new Date(2026, 9, 15));
    const changed: Db = { ...a, students: [stu({ start: '2026-10', from: '2026-10', level: 'second', category: 'private', fee: 550 })] };
    const b = generate(changed, new Date(2026, 10, 2));
    expect(b.payments.find(p => p.key === '2026-10')!.amount).toBe(200);
    expect(b.payments.find(p => p.key === '2026-11')!.amount).toBe(550);
  });
  it('crosses the year boundary', () => {
    const d = generate(dbWith([stu({ start: '2026-12', from: '2026-12' })]), new Date(2027, 0, 2));
    expect(d.payments.map(p => p.key)).toEqual(['2026-12', '2027-01']);
    expect(d.payments[1].year).toBe(2027);
  });
});
describe('status', () => {
  const p = (key: string, isPaid = false) => ({ key, isPaid });
  it('follows the day of month', () => {
    expect(statusOf(p('2026-11'), new Date(2026, 10, 4))).toBe('pending');
    expect(statusOf(p('2026-11'), new Date(2026, 10, 5))).toBe('unpaid');
    expect(statusOf(p('2026-11'), new Date(2026, 10, 9))).toBe('unpaid');
    expect(statusOf(p('2026-11'), new Date(2026, 10, 10))).toBe('overdue');
  });
  it('paid wins; past unpaid is overdue', () => {
    expect(statusOf(p('2026-11', true), new Date(2026, 10, 28))).toBe('paid');
    expect(statusOf(p('2026-10'), new Date(2026, 10, 1))).toBe('overdue');
  });
});
describe('calculations', () => {
  it('sums expected and collected', () => {
    const base = { id: 'x', studentId: 's', key: '2026-11', year: 2026, month: 11, paidDate: null };
    const r = summarize([
      { group: 'first', p: { ...base, amount: 200, isPaid: true } },
      { group: 'first', p: { ...base, amount: 200, isPaid: false } },
      { group: 'second-private', p: { ...base, amount: 550, isPaid: true } },
    ]);
    expect(r.all.collected).toBe(750);
    expect(r.all.expected).toBe(950);
    expect(r.groups['first'].unpaid).toBe(1);
  });
});
describe('storage and backup', () => {
  it('round-trips through export and import', () => {
    const d = generate(dbWith([stu()]), new Date(2026, 10, 20));
    const r = importJson(exportJson(d));
    expect(r.error).toBe(undefined);
    expect(r.db!.payments).toHaveLength(1);
  });
  it('rejects bad and duplicate data', () => {
    expect(importJson('nope').error).toBeDefined();
    expect(importJson('{"students":[],"payments":"x"}').error).toBeDefined();
    const d = generate(dbWith([stu()]), new Date(2026, 10, 20));
    const dup = { ...d, payments: [...d.payments, { ...d.payments[0], id: 'other' }] };
    expect(importJson(JSON.stringify(dup)).error).toBeDefined();
  });
  it('recovers from corrupted storage and persists', () => {
    const s = mem();
    s.setItem('spt:data', '{broken');
    expect(load(s).students).toHaveLength(0);
    save(dbWith([stu()]), s);
    expect(load(s).students).toHaveLength(1);
  });
});
