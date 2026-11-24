import type { FrictionMode } from '../groups/types';

/** Usage budget a successful unlock grants. */
export const UNLOCK_BUDGET_SEC = 5 * 60;
export const SOFT_BASE_BREATH_SEC = 30;
export const SOFT_STEP_SEC = 15;
export const SOFT_MAX_BREATH_SEC = 120;
export const MEDIUM_MIN_INTENTION_CHARS = 12;
export const HARD_PASSES_PER_WEEK = 1;

/** Each unlock of the day makes the next breathing pause longer. */
export function softBreathSeconds(unlocksToday: number): number {
  return Math.min(SOFT_MAX_BREATH_SEC, SOFT_BASE_BREATH_SEC + unlocksToday * SOFT_STEP_SEC);
}

export function intentionIsValid(text: string): boolean {
  return text.trim().length >= MEDIUM_MIN_INTENTION_CHARS;
}

export function hardPassAvailable(passesUsedThisWeek: number): boolean {
  return passesUsedThisWeek < HARD_PASSES_PER_WEEK;
}

export function frictionCopy(mode: FrictionMode): { title: string; subtitle: string } {
  switch (mode) {
    case 'soft':
      return { title: 'Take a breath', subtitle: 'A short pause, then it is yours for 5 minutes.' };
    case 'medium':
      return { title: 'What are you here for?', subtitle: 'Name it, then decide.' };
    case 'hard':
      return {
        title: 'Locked until tomorrow',
        subtitle: 'You chose this. Future you says thanks.',
      };
  }
}

export type UnlockFilter = {
  kind: 'unlock' | 'hard-pass';
  since: number;
  groupId?: string;
  mode?: FrictionMode;
};

export function countUnlocks(
  unlocks: { groupId: string; mode: FrictionMode; kind: string; timestamp: number }[],
  f: UnlockFilter,
): number {
  return unlocks.filter(
    (u) =>
      u.kind === f.kind &&
      u.timestamp >= f.since &&
      (f.groupId === undefined || u.groupId === f.groupId) &&
      (f.mode === undefined || u.mode === f.mode),
  ).length;
}
