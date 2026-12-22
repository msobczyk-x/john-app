import type { DaySummary } from '../gamification/summary';
import { startOfDay } from '../time';

/** Monday 00:00 of the week containing `ts`. */
export function weekStart(ts: number): number {
  const d = new Date(startOfDay(ts));
  const offset = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - offset);
  return d.getTime();
}

/** Days grouped by the week they fall in, oldest week first. */
export function byWeek(summaries: DaySummary[]): Map<number, DaySummary[]> {
  const weeks = new Map<number, DaySummary[]>();
  for (const s of summaries) {
    const start = weekStart(s.start);
    weeks.set(start, [...(weeks.get(start) ?? []), s]);
  }
  return weeks;
}

/**
 * A full-week target shrunk to the share of days still left to count, so a
 * short week (settling in, days off) can still be met. At least 1.
 */
export function scaledWeekTarget(full: number, possible: number, left: number): number {
  return Math.max(1, Math.round((full * left) / possible));
}
