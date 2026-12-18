import type { GoalId } from '@/domain/life/goals';
import { DEFAULT_DAY } from '@/domain/life/schedule';

export const STORE_VERSION = 6;

/** The single goal versions before 6 stored, mapped to the goal it became. */
const LEGACY_GOAL: Record<string, GoalId> = {
  'less-scrolling': 'scroll-less',
  'better-sleep': 'sleep-better',
  'more-focus': 'focus-work',
  'be-present': 'be-present',
};

/** Fields older versions persisted. */
type Legacy = {
  seenPayday?: string | null;
  seenLevel?: number;
  seenAchievements?: string[];
  goal?: string | null;
};

/** Brings a persisted app store from `version` up to STORE_VERSION. */
export function migrateAppState<T extends object>(persisted: unknown, version: number): T {
  let state = persisted as Record<string, unknown> & Legacy;
  if (version < 3) state = { ...state, day: DEFAULT_DAY };
  if (version < 4) state = { ...state, placements: {} };
  if (version < 5) {
    // One story cursor replaces the payday and achievement flags. It starts at the
    // last payday shown, so nobody gets old days replayed.
    const { seenPayday, seenLevel: _level, seenAchievements: _seen, ...rest } = state;
    state = { ...rest, seenStoryDay: seenPayday ?? null };
  }
  if (version < 6) {
    // One onboarding goal becomes a list of up to three.
    const { goal, ...rest } = state;
    const mapped = goal ? LEGACY_GOAL[goal] : undefined;
    state = { ...rest, goals: mapped ? [mapped] : [], goalTargets: {} };
  }
  return state as unknown as T;
}
