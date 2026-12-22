import { dayKey } from '@/domain/time';

import { useAppStore } from '../app-store';

jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: { getItemSync: () => null, setItemSync: () => {}, removeItemSync: () => {} },
}));

const day = (i: number) => dayKey(new Date(2026, 10, 2 + i).getTime());
const picks = () => {
  const { goals, goalSpans } = useAppStore.getState();
  return { goals, goalSpans };
};

describe('swapGoal', () => {
  const { setGoals, swapGoal, reset } = useAppStore.getState();
  beforeEach(() => {
    reset();
    setGoals(['scroll-less', 'sleep-better', 'focus-work']);
  });

  it('puts the new goal in the old one’s place and dates both', () => {
    swapGoal('sleep-better', 'be-present', day(3));
    expect(picks()).toEqual({
      goals: ['scroll-less', 'be-present', 'focus-work'],
      goalSpans: {
        'sleep-better': [{ from: null, until: day(3) }],
        'be-present': [{ from: day(3), until: null }],
      },
    });
  });

  it('ignores a goal already picked and a goal not picked', () => {
    const before = picks();
    swapGoal('sleep-better', 'focus-work', day(3));
    swapGoal('sleep-better', 'sleep-better', day(3));
    swapGoal('more-hobby', 'be-present', day(3));
    expect(picks()).toEqual(before);
  });

  it('leaves no empty or duplicate span after a swap out and back on one day', () => {
    swapGoal('sleep-better', 'be-present', day(3));
    swapGoal('be-present', 'sleep-better', day(3));
    expect(picks()).toEqual({
      goals: ['scroll-less', 'sleep-better', 'focus-work'],
      goalSpans: { 'sleep-better': [{ from: null, until: null }] },
    });
  });

  it('leaves no spans once onboarding picks start over', () => {
    swapGoal('sleep-better', 'be-present', day(3));
    setGoals(['sleep-better']);
    expect(picks()).toEqual({ goals: ['sleep-better'], goalSpans: {} });
  });
});
