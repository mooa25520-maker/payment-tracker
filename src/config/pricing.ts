import type { Category, Group, GroupId, Level, Student } from '../types/index.ts';
export const PRICING: Record<string, { label: string; fee: number }> = {
  'first': { label: 'First Secondary', fee: 200 },
  'second-general': { label: 'Second Secondary · General', fee: 250 },
  'second-private': { label: 'Second Secondary · Private', fee: 550 },
};
export const DEFAULT_GROUPS: Group[] = Object.entries(PRICING).map(([id, g]) => ({ id, ...g }));
export function getGroups(settings: Record<string, unknown>): Group[] {
  const raw = settings.groups;
  if (!Array.isArray(raw)) return DEFAULT_GROUPS;
  const custom = raw.filter((g): g is Group =>
    typeof g === 'object' && g !== null &&
    typeof (g as Group).id === 'string' &&
    typeof (g as Group).label === 'string' &&
    typeof (g as Group).fee === 'number' &&
    Number.isFinite((g as Group).fee) && (g as Group).fee >= 0
  );
  const defaults = DEFAULT_GROUPS.filter(g => !custom.some(x => x.id === g.id));
  return [...defaults, ...custom];
}
export const groupOf = (s: Pick<Student, 'level' | 'category'> & { groupId?: GroupId }, groups: Group[] = DEFAULT_GROUPS): GroupId => {
  if (s.groupId && groups.some(g => g.id === s.groupId)) return s.groupId;
  return s.level === 'first' ? 'first' : (`second-${s.category}` as GroupId);
};
export const feeFor = (level: Level, category: Category, groups: Group[] = DEFAULT_GROUPS): number => {
  const id = level === 'first' ? 'first' : (`second-${category}` as GroupId);
  return groups.find(g => g.id === id)?.fee ?? 0;
};
