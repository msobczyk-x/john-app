import type { DaySummary } from '../gamification/summary';
import { dayKey } from '../time';

/** What TestFlight testers can choose to share. No app names exist to share: iOS never tells us. */
export type ValidationReport = {
  version: 1;
  daysSinceStart: number;
  baselineMinutes: number | null;
  rollingMinutes: number | null;
  /** Change against the baseline, uncapped; negative means more use. */
  improvementPct: number | null;
  /** Minutes reclaimed in each full 7-day window after the baseline week, oldest first. */
  weeklyReclaimed: number[];
  /** Distracting apps chosen, enabled, and at least one blocking day block. */
  restrictionsActive: boolean;
  blockingBlocks: number;
  freeTimeLimitMin: number | null;
  /** Median minutes a day spent in john. itself over the last 28 finished days. */
  medianAppMinutes: number;
  unlocksLast7Days: number;
  bestStreak: number;
  vacationDays: number;
};

export type ReportInput = {
  summaries: DaySummary[];
  baseline: number | null;
  rolling: number | null;
  sessions: { start: number; end: number }[];
  restrictions: { active: boolean; blockingBlocks: number; freeTimeLimitMin: number | null };
  bestStreak: number;
  startedAt: number;
  now: number;
};

const DAY_MS = 24 * 60 * 60 * 1000;

/** Minutes reclaimed per full week (7 counted days) after the baseline; vacation days are skipped. */
export function weeklyReclaimedSeries(summaries: DaySummary[], baseline: number | null): number[] {
  if (baseline === null) return [];
  const days = summaries.filter((s) => s.final && !s.baseline && !s.vacation);
  const weeks: number[] = [];
  for (let i = 0; i + 7 <= days.length; i += 7) {
    weeks.push(
      days.slice(i, i + 7).reduce((sum, s) => sum + Math.max(0, baseline - s.totalUsed), 0),
    );
  }
  return weeks;
}

/** Median of per-day minutes in the app, counting days with no session as zero. */
export function medianAppMinutes(
  sessions: { start: number; end: number }[],
  days: string[],
): number {
  if (days.length === 0) return 0;
  const perDay = new Map(days.map((d) => [d, 0]));
  for (const s of sessions) {
    const key = dayKey(s.start);
    if (perDay.has(key)) perDay.set(key, perDay.get(key)! + (s.end - s.start) / 60000);
  }
  const sorted = [...perDay.values()].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const median = sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  return Math.round(median * 10) / 10;
}

export function validationReport(i: ReportInput): ValidationReport {
  const finished = i.summaries.filter((s) => s.final);
  return {
    version: 1,
    daysSinceStart: Math.floor((i.now - i.startedAt) / DAY_MS),
    baselineMinutes: i.baseline,
    rollingMinutes: i.rolling,
    improvementPct:
      i.baseline && i.rolling !== null
        ? Math.round(((i.baseline - i.rolling) / i.baseline) * 100)
        : null,
    weeklyReclaimed: weeklyReclaimedSeries(i.summaries, i.baseline),
    restrictionsActive: i.restrictions.active,
    blockingBlocks: i.restrictions.blockingBlocks,
    freeTimeLimitMin: i.restrictions.freeTimeLimitMin,
    medianAppMinutes: medianAppMinutes(
      i.sessions,
      finished.slice(-28).map((s) => s.day),
    ),
    unlocksLast7Days: finished.slice(-7).reduce((sum, s) => sum + s.unlocks + s.hardPasses, 0),
    bestStreak: i.bestStreak,
    vacationDays: i.summaries.filter((s) => s.vacation).length,
  };
}

/** Plain text for the share sheet: readable lines first, then the JSON the team parses. */
export function formatReport(r: ValidationReport): string {
  const lines = [
    'john. results',
    `Day ${r.daysSinceStart} since moving in`,
    r.baselineMinutes === null
      ? 'Still in the settling-in week'
      : `Distracting apps: ${r.baselineMinutes} → ${r.rollingMinutes ?? '—'} min a day` +
        (r.improvementPct === null ? '' : ` (${r.improvementPct}% better)`),
    `Time reclaimed per week: ${r.weeklyReclaimed.length ? r.weeklyReclaimed.join(', ') + ' min' : 'no full week yet'}`,
    `Blocking still on: ${r.restrictionsActive ? 'yes' : 'no'}`,
    `Time in john. itself: ${r.medianAppMinutes} min a day (median)`,
  ];
  return `${lines.join('\n')}\n\n${JSON.stringify(r)}`;
}
