import Storage from 'expo-sqlite/kv-store';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { AppGroup } from '@/domain/groups/types';
import { DEFAULT_DAY, type LifeBlock } from '@/domain/life/schedule';
import type { Placements, Slot } from '@/domain/life/shop';

export type Goal = 'less-scrolling' | 'better-sleep' | 'more-focus' | 'be-present';

type AppState = {
  onboardingDone: boolean;
  goal: Goal | null;
  baselineStartedAt: number | null;
  /** The first group is the distraction list; John's day decides when it is shielded. */
  groups: AppGroup[];
  day: LifeBlock[];
  /** Personal goal for daily distractive minutes; null until the user sets one. */
  goalMinutes: number | null;
  /** Days off (YYYY-MM-DD): nothing is blocked and streaks pause. */
  vacationDays: string[];
  /** Last finished day (YYYY-MM-DD) whose story was already shown on the payday card. */
  seenStoryDay: string | null;
  /** Owned items the user put in John's home, per slot. */
  placements: Placements;
  markStorySeen: (day: string) => void;
  setGoal: (goal: Goal) => void;
  /** Ends onboarding and starts the settling-in (baseline) week now. */
  completeOnboarding: () => void;
  upsertGroup: (group: AppGroup) => void;
  removeGroup: (id: string) => void;
  setDay: (day: LifeBlock[]) => void;
  setGoalMinutes: (minutes: number | null) => void;
  setVacationDays: (days: string[]) => void;
  placeItem: (slot: Slot, itemId: string) => void;
  reset: () => void;
};

/** Fields older versions persisted. */
type Legacy = { seenPayday?: string | null; seenLevel?: number; seenAchievements?: string[] };

const initial = {
  onboardingDone: false,
  goal: null,
  baselineStartedAt: null,
  groups: [],
  day: DEFAULT_DAY,
  goalMinutes: null as number | null,
  vacationDays: [] as string[],
  seenStoryDay: null as string | null,
  placements: {} as Placements,
} satisfies Partial<AppState>;

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      ...initial,
      setGoal: (goal) => set({ goal }),
      markStorySeen: (day) =>
        set((s) => ({
          seenStoryDay: s.seenStoryDay && s.seenStoryDay > day ? s.seenStoryDay : day,
        })),
      completeOnboarding: () => set({ onboardingDone: true, baselineStartedAt: Date.now() }),
      upsertGroup: (group) =>
        set((s) => {
          const exists = s.groups.some((g) => g.id === group.id);
          return {
            groups: exists
              ? s.groups.map((g) => (g.id === group.id ? group : g))
              : [...s.groups, group],
          };
        }),
      removeGroup: (id) => set((s) => ({ groups: s.groups.filter((g) => g.id !== id) })),
      setDay: (day) => set({ day }),
      setGoalMinutes: (goalMinutes) => set({ goalMinutes }),
      setVacationDays: (vacationDays) => set({ vacationDays }),
      placeItem: (slot, itemId) =>
        set((s) => ({ placements: { ...s.placements, [slot]: itemId } })),
      reset: () => set(initial),
    }),
    {
      name: 'app-store',
      version: 5,
      migrate: (persisted, version) => {
        let state = persisted as Partial<AppState> & Legacy;
        if (version < 3) state = { ...state, day: DEFAULT_DAY };
        if (version < 4) state = { ...state, placements: {} };
        if (version < 5) {
          // One story cursor replaces the payday and achievement flags. It starts at the
          // last payday shown, so nobody gets old days replayed.
          const { seenPayday, seenLevel: _level, seenAchievements: _seen, ...rest } = state;
          state = { ...rest, seenStoryDay: seenPayday ?? null };
        }
        return state;
      },
      // Synchronous reads hydrate the store before the first render, so the
      // onboarding gate never flashes the wrong stack.
      storage: createJSONStorage(() => ({
        getItem: (key) => Storage.getItemSync(key),
        setItem: (key, value) => Storage.setItemSync(key, value),
        removeItem: (key) => {
          Storage.removeItemSync(key);
        },
      })),
    },
  ),
);

export function newId(): string {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}
