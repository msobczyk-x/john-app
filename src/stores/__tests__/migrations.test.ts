import { DEFAULT_DAY } from '@/domain/life/schedule';

import { migrateAppState, STORE_VERSION } from '../migrations';

describe('migrateAppState', () => {
  it('turns the single onboarding goal into a list', () => {
    const state = migrateAppState<Record<string, unknown>>(
      { onboardingDone: true, goal: 'better-sleep', seenStoryDay: null },
      5,
    );
    expect(state).toEqual({
      onboardingDone: true,
      seenStoryDay: null,
      goals: ['sleep-better'],
      goalTargets: {},
    });
  });

  it('maps every old goal and leaves none as an empty list', () => {
    const goalsOf = (goal: string | null) =>
      migrateAppState<{ goals: string[] }>({ goal }, 5).goals;
    expect(goalsOf('less-scrolling')).toEqual(['scroll-less']);
    expect(goalsOf('more-focus')).toEqual(['focus-work']);
    expect(goalsOf('be-present')).toEqual(['be-present']);
    expect(goalsOf(null)).toEqual([]);
    expect(goalsOf('unknown')).toEqual([]);
  });

  it('runs every step from the first version', () => {
    const state = migrateAppState<Record<string, unknown>>(
      { goal: 'more-focus', seenPayday: '2026-11-01', seenLevel: 3 },
      1,
    );
    expect(state).toEqual({
      day: DEFAULT_DAY,
      placements: {},
      seenStoryDay: '2026-11-01',
      goals: ['focus-work'],
      goalTargets: {},
    });
  });

  it('leaves the current version alone', () => {
    const current = { goals: ['be-present'], goalTargets: { 'be-present': 4 } };
    expect(migrateAppState(current, STORE_VERSION)).toBe(current);
  });
});
