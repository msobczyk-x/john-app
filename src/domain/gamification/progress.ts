import { unlockedAchievements } from './achievements';
import { challengeHistory, type ChallengeStatus } from './challenges';
import {
  type Accessory,
  accessoriesForLevel,
  type CompanionStage,
  gardenPlants,
  healthFromHistory,
  stageForLevel,
} from './companion';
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
  health: number;
  stage: CompanionStage;
  accessories: Accessory[];
  plants: number;
  challenge: ChallengeStatus | null;
  achievements: string[];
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
  const achievements = unlockedAchievements({
    level: level.level,
    bestStreak: streak.best,
    goodDays: summaries.filter((s) => s.final && s.success).length,
    urgesTotal: summaries.reduce((sum, s) => sum + s.urgesResisted, 0),
    challengesDone: weeks.filter((w) => w.done).length,
    baselineDone: summaries.filter((s) => s.baseline && s.final).length >= BASELINE_DAYS,
    minutesSaved,
  });

  return {
    summaries,
    baseline,
    xp: total,
    breakdown,
    level,
    streak,
    health: healthFromHistory(summaries, streak.frozenDays),
    stage: stageForLevel(level.level),
    accessories: accessoriesForLevel(level.level),
    plants: gardenPlants(summaries),
    challenge: weeks.at(-1) ?? null,
    achievements,
    minutesSaved,
  };
}
