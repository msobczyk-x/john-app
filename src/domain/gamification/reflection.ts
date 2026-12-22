import type { RankId } from '../life/career';
import type { Hobby } from '../life/schedule';
import { MOMENTS } from '../life/story/moments';
import type { LifeEvent } from '../life/story/types';
import type { WishStatus } from '../life/story/wishes';
import { weekStart } from '../life/weeks';
import { DAY_MS } from '../time';
import type { DaySummary } from './summary';

export type WeeklyReflection = {
  weekStart: number;
  /** True when the week has not finished yet (shown as "so far"). */
  partial: boolean;
  daysTracked: number;
  minutesUsed: number;
  avgPerDay: number;
  /** Average vs baseline in percent: -25 means 25% less than the baseline. Null without a baseline. */
  vsBaselinePct: number | null;
  goodDays: number;
  urgesResisted: number;
  unlocks: number;
  /** Minutes under the baseline, summed over the week's finished days. */
  minutesReclaimed: number;
  /** Days covered (YYYY-MM-DD), to join with John's pay. */
  days: string[];
  /** Lightest finished day of the week, if any. */
  bestDay: { start: number; minutes: number } | null;
};

/**
 * The week to reflect on: the last finished Monday–Sunday week if there is
 * one, otherwise the current week so far.
 */
export function weeklyReflection(
  summaries: DaySummary[],
  baseline: number | null,
  now: number,
): WeeklyReflection | null {
  if (summaries.length === 0) return null;
  const thisWeek = weekStart(now);
  const lastWeek = weekStart(thisWeek - DAY_MS);
  const hasLastWeek = summaries.some((s) => s.final && s.start >= lastWeek && s.start < thisWeek);
  const start = hasLastWeek ? lastWeek : thisWeek;
  const end = hasLastWeek ? thisWeek : Infinity;
  const days = summaries.filter((s) => s.start >= start && s.start < end);
  const tracked = days.filter((d) => d.final || !hasLastWeek);

  const minutesUsed = tracked.reduce((sum, d) => sum + d.totalUsed, 0);
  const avgPerDay = tracked.length ? Math.round(minutesUsed / tracked.length) : 0;
  const finished = days.filter((d) => d.final && !d.baseline);
  const best = finished.reduce<DaySummary | null>(
    (acc, d) => (acc === null || d.totalUsed < acc.totalUsed ? d : acc),
    null,
  );

  return {
    weekStart: start,
    partial: !hasLastWeek,
    daysTracked: tracked.length,
    minutesUsed,
    avgPerDay,
    vsBaselinePct:
      baseline && tracked.length ? Math.round(((avgPerDay - baseline) / baseline) * 100) : null,
    goodDays: days.filter((d) => d.final && d.success).length,
    urgesResisted: days.reduce((sum, d) => sum + d.urgesResisted, 0),
    unlocks: days.reduce((sum, d) => sum + d.unlocks + d.hardPasses, 0),
    minutesReclaimed: baseline
      ? finished.reduce((sum, d) => sum + Math.max(0, baseline - d.totalUsed), 0)
      : 0,
    days: days.map((d) => d.day),
    bestDay: best ? { start: best.start, minutes: best.totalUsed } : null,
  };
}

type Moment = Extract<LifeEvent, { kind: 'moment' }>;

/** What John's week held, for the story's closing pages. */
export type WeekRecap = {
  /** The week's best moments, oldest first, at most one a day. */
  moments: Moment[];
  /** The week's wish and how it went, or null while John was settling in. */
  wish: WishStatus | null;
  promotions: RankId[];
  masteries: { hobby: Hobby; level: number }[];
};

export const RECAP_MOMENTS = 3;
/** Kinds that fill an ordinary day; a recap skips them for the rarer ones. */
const ORDINARY = new Set(['everyday', 'gentle']);
const RANK = new Map(MOMENTS.map((m, i) => [m.key, i]));

/**
 * The recap of the week whose days are `days`, picked from John's story:
 * moments ranked by how rare their kind is (the order `MOMENTS` lists them).
 */
export function weekRecap(
  events: LifeEvent[],
  days: readonly string[],
  wish: WishStatus | null,
): WeekRecap {
  const week = events.filter((e) => days.includes(e.day));
  const picked = new Map<string, Moment>();
  const candidates = week
    .flatMap((e) => (e.kind === 'moment' && !ORDINARY.has(e.key) ? [e] : []))
    .sort(
      (a, b) =>
        (RANK.get(a.key) ?? Infinity) - (RANK.get(b.key) ?? Infinity) || a.day.localeCompare(b.day),
    );
  for (const m of candidates) {
    if (picked.size === RECAP_MOMENTS) break;
    if (!picked.has(m.day)) picked.set(m.day, m);
  }
  return {
    moments: [...picked.values()].sort((a, b) => a.day.localeCompare(b.day)),
    wish,
    promotions: week.flatMap((e) => (e.kind === 'promotion' ? [e.rank] : [])),
    masteries: week.flatMap((e) =>
      e.kind === 'mastery' ? [{ hobby: e.hobby, level: e.level }] : [],
    ),
  };
}
