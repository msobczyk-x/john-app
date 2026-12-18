import { computeStreak, type StreakState } from './streaks';
import { baselineMinutes, buildDaySummaries, type DaySummary, type HistoryInput } from './summary';
import { BASELINE_DAYS } from '../usage/usage';

export type Progress = {
  summaries: DaySummary[];
  baseline: number | null;
  streak: StreakState;
  minutesSaved: number;
};

/** Day summaries, baseline and streak, derived from stored history alone. */
export function computeProgress(input: Omit<HistoryInput, 'baselineDays'>): Progress {
  const summaries = buildDaySummaries({ ...input, baselineDays: BASELINE_DAYS });
  const baseline = baselineMinutes(summaries);
  const streak = computeStreak(summaries);
  const minutesSaved =
    baseline === null
      ? 0
      : summaries
          .filter((s) => s.final && !s.baseline)
          .reduce((sum, s) => sum + Math.max(0, baseline - s.totalUsed), 0);

  return { summaries, baseline, streak, minutesSaved };
}
