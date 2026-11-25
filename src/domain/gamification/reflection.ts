import { DAY_MS } from '../time';
import { evaluateWeek, type ChallengeStatus, weekStart } from './challenges';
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
  challenge: ChallengeStatus;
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
    challenge: evaluateWeek(summaries, start, baseline),
  };
}
