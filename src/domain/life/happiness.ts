import type { DaySummary } from '../gamification/summary';

export const HAPPINESS_START = 70;
/** John is never unhappy: a rough week leaves him "content", not sad. */
export const HAPPINESS_FLOOR = 40;
const WINDOW_DAYS = 7;

export type Mood = 'content' | 'happy' | 'glowing';

/** How balanced the last week was: limits kept and days without unlocks. */
export function happiness(summaries: DaySummary[]): number {
  const { days, limitKeptDays, calmDays } = happinessBreakdown(summaries);
  if (days === 0) return HAPPINESS_START;
  const score = (limitKeptDays + calmDays) / 2 / days;
  return Math.round(HAPPINESS_FLOOR + (100 - HAPPINESS_FLOOR) * score);
}

export type HappinessBreakdown = {
  /** Counted days in the window (finished, past settling in, not on vacation). */
  days: number;
  limitKeptDays: number;
  /** Days without an unlock or emergency pass. */
  calmDays: number;
};

/** What happiness is made of: the last week's limits kept and calm days. */
export function happinessBreakdown(summaries: DaySummary[]): HappinessBreakdown {
  const days = summaries.filter((s) => s.final && !s.baseline && !s.vacation).slice(-WINDOW_DAYS);
  return {
    days: days.length,
    limitKeptDays: days.filter((s) => s.groups.every((g) => !g.reached)).length,
    calmDays: days.filter((s) => s.unlocks === 0 && s.hardPasses === 0).length,
  };
}

export function moodFor(value: number): Mood {
  if (value >= 85) return 'glowing';
  if (value >= 60) return 'happy';
  return 'content';
}

/**
 * How many finished days in a row John has been glowing, as of the end of each
 * finished day. A day that is not glowing resets the run to 0; a day off
 * pauses it, like the streak.
 */
export function glowingRunByDay(summaries: DaySummary[]): Record<string, number> {
  const runs: Record<string, number> = {};
  // The days happiness counts, last week only: one pass instead of a prefix per day.
  const week: DaySummary[] = [];
  let run = 0;
  for (const s of summaries) {
    if (!s.final) continue;
    if (s.vacation) {
      runs[s.day] = run;
      continue;
    }
    if (!s.baseline) {
      week.push(s);
      if (week.length > WINDOW_DAYS) week.shift();
    }
    run = moodFor(happiness(week)) === 'glowing' ? run + 1 : 0;
    runs[s.day] = run;
  }
  return runs;
}
