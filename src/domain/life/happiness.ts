import type { DaySummary } from '../gamification/summary';

export const HAPPINESS_START = 70;
/** John is never unhappy: a rough week leaves him "content", not sad. */
export const HAPPINESS_FLOOR = 40;
const WINDOW_DAYS = 7;

export type Mood = 'content' | 'happy' | 'glowing';

/** How balanced the last week was: limits kept and days without unlocks. */
export function happiness(summaries: DaySummary[]): number {
  const days = summaries.filter((s) => s.final && !s.baseline && !s.vacation).slice(-WINDOW_DAYS);
  if (days.length === 0) return HAPPINESS_START;
  const score =
    days.reduce((sum, s) => {
      const limitKept = s.groups.every((g) => !g.reached) ? 1 : 0;
      const calm = s.unlocks === 0 && s.hardPasses === 0 ? 1 : 0;
      return sum + (limitKept + calm) / 2;
    }, 0) / days.length;
  return Math.round(HAPPINESS_FLOOR + (100 - HAPPINESS_FLOOR) * score);
}

export function moodFor(value: number): Mood {
  if (value >= 85) return 'glowing';
  if (value >= 60) return 'happy';
  return 'content';
}
