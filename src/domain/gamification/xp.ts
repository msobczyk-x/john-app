import type { StreakState } from './streaks';
import type { DaySummary } from './summary';

export const XP = {
  goodDay: 20,
  urgeResisted: 5,
  urgesPerDayCap: 10,
  per10MinSaved: 3,
  streakMilestone: { 3: 15, 7: 50, 14: 100, 30: 250, 60: 500, 100: 1000 } as Record<number, number>,
  mediumUnlockBase: 10,
} as const;

/** The n-th medium unlock of a day (0-based) costs more each time. */
export function mediumUnlockCost(unlocksToday: number): number {
  return XP.mediumUnlockBase * (unlocksToday + 1);
}

function mediumCostForDay(count: number): number {
  let total = 0;
  for (let i = 0; i < count; i++) total += mediumUnlockCost(i);
  return total;
}

export type XpBreakdown = {
  goodDays: number;
  urges: number;
  timeSaved: number;
  milestones: number;
  challenges: number;
  unlockCosts: number;
};

export function xpForDay(
  s: DaySummary,
  baseline: number | null,
): Omit<XpBreakdown, 'milestones' | 'challenges'> {
  const saved =
    !s.baseline && s.final && baseline !== null ? Math.max(0, baseline - s.totalUsed) : 0;
  return {
    goodDays: s.final && s.success ? XP.goodDay : 0,
    urges: Math.min(s.urgesResisted, XP.urgesPerDayCap) * XP.urgeResisted,
    timeSaved: Math.floor(saved / 10) * XP.per10MinSaved,
    unlockCosts: mediumCostForDay(s.mediumUnlocks),
  };
}

export function totalXp(
  summaries: DaySummary[],
  baseline: number | null,
  streak: StreakState,
  challengeRewards: number,
): { total: number; breakdown: XpBreakdown } {
  const breakdown: XpBreakdown = {
    goodDays: 0,
    urges: 0,
    timeSaved: 0,
    milestones: streak.milestones.reduce((sum, m) => sum + (XP.streakMilestone[m] ?? 0), 0),
    challenges: challengeRewards,
    unlockCosts: 0,
  };
  for (const s of summaries) {
    const d = xpForDay(s, baseline);
    breakdown.goodDays += d.goodDays;
    breakdown.urges += d.urges;
    breakdown.timeSaved += d.timeSaved;
    breakdown.unlockCosts += d.unlockCosts;
  }
  const total =
    breakdown.goodDays +
    breakdown.urges +
    breakdown.timeSaved +
    breakdown.milestones +
    breakdown.challenges -
    breakdown.unlockCosts;
  return { total: Math.max(0, total), breakdown };
}
