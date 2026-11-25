import type { DaySummary } from './summary';

export const FREEZE_EVERY_DAYS = 7;
export const MAX_FREEZES = 2;
export const STREAK_MILESTONES = [3, 7, 14, 30, 60, 100] as const;

export type StreakState = {
  current: number;
  best: number;
  freezes: number;
  /** Days a freeze covered for. */
  frozenDays: string[];
  /** Milestones reached, in order (each streak run can hit them again). */
  milestones: number[];
  /** Today is going well so far (not counted until it ends). */
  todayOnTrack: boolean;
  /** The streak at the end of each finished day. */
  afterDay: Record<string, number>;
};

/**
 * Walk finished days in order. A success extends the streak and every 7th day
 * earns a freeze (max 2); a failure spends a freeze if one is left, otherwise
 * the streak resets. Today only counts once it is over.
 */
export function computeStreak(summaries: DaySummary[]): StreakState {
  let current = 0;
  let best = 0;
  let freezes = 0;
  const frozenDays: string[] = [];
  const milestones: number[] = [];
  const afterDay: Record<string, number> = {};

  for (const s of summaries) {
    if (!s.final) continue;
    if (s.vacation) {
      // A day off pauses the streak: it neither grows nor breaks.
      afterDay[s.day] = current;
      continue;
    }
    if (s.success) {
      current += 1;
      best = Math.max(best, current);
      if (current % FREEZE_EVERY_DAYS === 0 && freezes < MAX_FREEZES) freezes += 1;
      if ((STREAK_MILESTONES as readonly number[]).includes(current)) milestones.push(current);
    } else if (freezes > 0 && current > 0) {
      freezes -= 1;
      frozenDays.push(s.day);
    } else {
      current = 0;
    }
    afterDay[s.day] = current;
  }

  const today = summaries.at(-1);
  return {
    current,
    best,
    freezes,
    frozenDays,
    milestones,
    todayOnTrack: !!today && !today.final && today.success,
    afterDay,
  };
}
