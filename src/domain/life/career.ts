import { blockHours, type LifeBlock } from './schedule';
import type { DaySummary } from '../gamification/summary';

export type RankId = 'intern' | 'junior' | 'associate' | 'senior' | 'lead' | 'director';

/** A step on John's career ladder: reached after `hours` of calm work, paying `raise` on top of base pay. */
export type Rank = { id: RankId; title: string; hours: number; raise: number };

/** Lowest first. The raise grows 5% a rank and stops at 25%. */
export const RANKS: readonly Rank[] = [
  { id: 'intern', title: 'Intern', hours: 0, raise: 0 },
  { id: 'junior', title: 'Junior', hours: 40, raise: 0.05 },
  { id: 'associate', title: 'Associate', hours: 120, raise: 0.1 },
  { id: 'senior', title: 'Senior', hours: 280, raise: 0.15 },
  { id: 'lead', title: 'Lead', hours: 500, raise: 0.2 },
  { id: 'director', title: 'Director', hours: 800, raise: 0.25 },
];

export const MAX_RAISE = 0.25;

export function rankFor(hours: number): Rank {
  return RANKS.findLast((r) => hours >= r.hours) ?? RANKS[0];
}

export function rankById(id: RankId): Rank {
  return RANKS.find((r) => r.id === id) ?? RANKS[0];
}

/** The raise a rank pays, never above `MAX_RAISE`. */
export function raiseFor(id: RankId): number {
  return Math.min(MAX_RAISE, rankById(id).raise);
}

/**
 * Work hours a day adds to John's career: a finished, ordinary day (not
 * settling in, not a day off) with no unlocks and no emergency pass.
 */
export function calmWorkHours(s: DaySummary, plan: LifeBlock[], startedAt?: number): number {
  if (!s.final || s.vacation || s.baseline || s.unlocks > 0 || s.hardPasses > 0) return 0;
  return blockHours(plan, 'work', s.start, { since: startedAt });
}

/** Calm work hours before each day, and the rank John goes into it with. */
export type CareerByDay = Record<string, { hours: number; rank: RankId }>;

/** Rank going into each day and calm work hours so far, walking finished days. */
export function careerByDay(
  summaries: DaySummary[],
  plan: LifeBlock[],
  startedAt?: number,
): CareerByDay {
  const byDay: CareerByDay = {};
  let hours = 0;
  for (const s of summaries) {
    byDay[s.day] = { hours, rank: rankFor(hours).id };
    hours += calmWorkHours(s, plan, startedAt);
  }
  return byDay;
}

export type Career = { rank: Rank; hours: number; next: Rank | null };

/** John's rank after every finished day, and the next one up. Ranks never go down. */
export function careerNow(
  summaries: DaySummary[],
  plan: LifeBlock[],
  startedAt?: number,
  byDay: CareerByDay = careerByDay(summaries, plan, startedAt),
): Career {
  const last = summaries.at(-1);
  const hours = last ? (byDay[last.day]?.hours ?? 0) + calmWorkHours(last, plan, startedAt) : 0;
  const rank = rankFor(hours);
  return { rank, hours, next: RANKS.find((r) => r.hours > hours) ?? null };
}
