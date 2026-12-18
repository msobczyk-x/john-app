import { challengeHistory, type ChallengeStatus } from './challenges';
import { type LevelProgress, levelProgress } from './levels';
import { computeStreak, type StreakState } from './streaks';
import { baselineMinutes, buildDaySummaries, type DaySummary, type HistoryInput } from './summary';
import { totalXp, type XpBreakdown } from './xp';
import { BASELINE_DAYS } from '../usage/usage';

export type Progress = {
  summaries: DaySummary[];
  baseline: number | null;
  xp: number;
  breakdown: XpBreakdown;
  level: LevelProgress;
  streak: StreakState;
  challenge: ChallengeStatus | null;
  minutesSaved: number;
};

/** Everything the gamified UI shows, derived from stored history alone. */
export function computeProgress(input: Omit<HistoryInput, 'baselineDays'>): Progress {
  const summaries = buildDaySummaries({ ...input, baselineDays: BASELINE_DAYS });
  const baseline = baselineMinutes(summaries);
  const streak = computeStreak(summaries);
  const weeks = challengeHistory(summaries, baseline);
  const challengeRewards = weeks.filter((w) => w.done).reduce((sum, w) => sum + w.def.reward, 0);
  const { total, breakdown } = totalXp(summaries, baseline, streak, challengeRewards);
  const level = levelProgress(total);
  const minutesSaved =
    baseline === null
      ? 0
      : summaries
          .filter((s) => s.final && !s.baseline)
          .reduce((sum, s) => sum + Math.max(0, baseline - s.totalUsed), 0);

  return {
    summaries,
    baseline,
    xp: total,
    breakdown,
    level,
    streak,
    challenge: weeks.at(-1) ?? null,
    minutesSaved,
  };
}
