import { blockHours, HOBBIES, type Hobby, type LifeBlock } from './schedule';
import type { DaySummary } from '../gamification/summary';

export type HobbyLevel = { level: number; title: string; hours: number };

/** Lowest first; every hobby climbs the same table. */
export const HOBBY_LEVELS: readonly HobbyLevel[] = [
  { level: 1, title: 'Beginner', hours: 0 },
  { level: 2, title: 'Hobbyist', hours: 20 },
  { level: 3, title: 'Regular', hours: 80 },
  { level: 4, title: 'Expert', hours: 180 },
  { level: 5, title: 'Master', hours: 400 },
];

export function levelFor(hours: number): HobbyLevel {
  return HOBBY_LEVELS.findLast((l) => hours >= l.hours) ?? HOBBY_LEVELS[0];
}

/**
 * Hobby hours a day adds, per hobby: a finished day, not a day off, with the
 * free-time limit kept.
 */
export function practiceHours(
  s: DaySummary,
  plan: LifeBlock[],
  startedAt?: number,
): Partial<Record<Hobby, number>> {
  const limitKept = s.groups.length > 0 && s.groups.every((g) => !g.reached);
  if (!s.final || s.vacation || !limitKept) return {};
  const hours: Partial<Record<Hobby, number>> = {};
  for (const hobby of HOBBIES) {
    const h = blockHours(plan, 'hobby', s.start, { hobby, since: startedAt });
    if (h > 0) hours[hobby] = h;
  }
  return hours;
}

/** Hobby hours practised over every finished day. */
function totalHours(
  summaries: DaySummary[],
  plan: LifeBlock[],
  startedAt?: number,
): Partial<Record<Hobby, number>> {
  const total: Partial<Record<Hobby, number>> = {};
  for (const s of summaries) {
    for (const [hobby, h] of Object.entries(practiceHours(s, plan, startedAt)) as [
      Hobby,
      number,
    ][]) {
      total[hobby] = (total[hobby] ?? 0) + h;
    }
  }
  return total;
}

export type HobbyMastery = {
  hours: number;
  level: number;
  title: string;
  next: HobbyLevel | null;
};

/** How far John has come with each hobby he owns. Levels never go down. */
export function masteryNow(
  summaries: DaySummary[],
  plan: LifeBlock[],
  owned: readonly Hobby[],
  startedAt?: number,
): Partial<Record<Hobby, HobbyMastery>> {
  const total = totalHours(summaries, plan, startedAt);
  const result: Partial<Record<Hobby, HobbyMastery>> = {};
  for (const hobby of owned) {
    const hours = total[hobby] ?? 0;
    const { level, title } = levelFor(hours);
    result[hobby] = {
      hours,
      level,
      title,
      next: HOBBY_LEVELS.find((l) => l.hours > hours) ?? null,
    };
  }
  return result;
}
