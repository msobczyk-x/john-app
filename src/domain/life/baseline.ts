import type { DaySummary } from '../gamification/summary';

export const ROLLING_DAYS = 28;
/** Improvement beyond this earns nothing extra; reaching the goal earns the same maximum. */
export const MAX_IMPROVEMENT = 0.5;

/** Average distractive minutes over the last 28 finished days after the baseline week. */
export function rollingBaseline(summaries: DaySummary[]): number | null {
  const days = summaries.filter((s) => s.final && !s.baseline && !s.vacation).slice(-ROLLING_DAYS);
  if (days.length === 0) return null;
  return Math.round(days.reduce((sum, s) => sum + s.totalUsed, 0) / days.length);
}

/**
 * Share of distractive time cut against the initial baseline, 0…MAX_IMPROVEMENT.
 * At or under the personal goal it stays at the maximum, so keeping a good
 * habit pays as much as building it.
 */
export function improvement(used: number, baseline: number | null, goal: number | null): number {
  if (goal !== null && used <= goal && baseline !== null) return MAX_IMPROVEMENT;
  if (baseline === null || baseline <= 0) return 0;
  return Math.min(MAX_IMPROVEMENT, Math.max(0, (baseline - used) / baseline));
}

/** Minutes reclaimed against the initial baseline over the last 7 finished days. */
export function weeklyReclaimed(summaries: DaySummary[], baseline: number | null): number {
  if (baseline === null) return 0;
  return summaries
    .filter((s) => s.final && !s.baseline && !s.vacation)
    .slice(-7)
    .reduce((sum, s) => sum + Math.max(0, baseline - s.totalUsed), 0);
}
