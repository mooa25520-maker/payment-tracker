export type Level = 'first' | 'second';
export type Category = 'general' | 'private';
export type GroupId = string;
export interface Group { id: GroupId; label: string; fee: number }
export type MonthKey = string; // "YYYY-MM"
export interface Student {
  id: string; name: string; phone: string; level: Level; category: Category;
  fee: number; active: boolean; start: MonthKey; from: MonthKey; groupId?: GroupId;
}
export interface Payment {
  id: string; studentId: string; key: MonthKey; year: number; month: number;
  amount: number; isPaid: boolean; paidDate: string | null;
}
export interface Db { version: number; students: Student[]; payments: Payment[]; settings: Record<string, unknown>; }
export type Status = 'paid' | 'pending' | 'unpaid' | 'overdue';
