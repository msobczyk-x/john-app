import Storage from 'expo-sqlite/kv-store';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { AppGroup } from '@/domain/groups/types';

export type Goal = 'less-scrolling' | 'better-sleep' | 'more-focus' | 'be-present';

type AppState = {
  onboardingDone: boolean;
  goal: Goal | null;
  companionName: string;
  baselineStartedAt: number | null;
  groups: AppGroup[];
  /** Highest level already celebrated. */
  seenLevel: number;
  /** Achievements already celebrated. */
  seenAchievements: string[];
  markLevelSeen: (level: number) => void;
  markAchievementsSeen: (ids: string[]) => void;
  setGoal: (goal: Goal) => void;
  setCompanionName: (name: string) => void;
  completeOnboarding: (now: number) => void;
  upsertGroup: (group: AppGroup) => void;
  removeGroup: (id: string) => void;
  reset: () => void;
};

const initial = {
  onboardingDone: false,
  goal: null,
  companionName: 'Pip',
  baselineStartedAt: null,
  groups: [],
  seenLevel: 1,
  seenAchievements: [] as string[],
} satisfies Partial<AppState>;

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      ...initial,
      setGoal: (goal) => set({ goal }),
      markLevelSeen: (level) => set((s) => ({ seenLevel: Math.max(s.seenLevel, level) })),
      markAchievementsSeen: (ids) =>
        set((s) => ({ seenAchievements: [...new Set([...s.seenAchievements, ...ids])] })),
      setCompanionName: (companionName) => set({ companionName }),
      completeOnboarding: (now) => set({ onboardingDone: true, baselineStartedAt: now }),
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
      reset: () => set(initial),
    }),
    {
      name: 'app-store',
      version: 2,
      migrate: (persisted, version) => {
        const state = persisted as Partial<AppState>;
        if (version < 2) return { ...state, seenLevel: 1, seenAchievements: [] };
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
