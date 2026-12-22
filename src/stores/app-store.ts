import Storage from 'expo-sqlite/kv-store';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { AppGroup } from '@/domain/groups/types';
import type { CheckInAnswer, GoalCheckIns } from '@/domain/life/check-in';
import {
  type GoalId,
  type GoalSpans,
  type GoalTargets,
  MAX_GOALS,
  swapSpans,
  withTarget,
} from '@/domain/life/goals';
import { DEFAULT_DAY, type LifeBlock } from '@/domain/life/schedule';
import type { Placements, Slot } from '@/domain/life/shop';

import { migrateAppState, STORE_VERSION } from './migrations';

type AppState = {
  onboardingDone: boolean;
  /** What the user and John want more of together, 1…MAX_GOALS once onboarding is done. */
  goals: GoalId[];
  /** Weekly targets the user tuned in the check-in. */
  goalTargets: GoalTargets;
  /** The days each goal was picked, once a swap changed the picks. */
  goalSpans: GoalSpans;
  /** Each goal's latest answer in the weekly check-in. */
  goalCheckIns: GoalCheckIns;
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
  /** The onboarding pick. It starts the goals over; `swapGoal` changes them later. */
  setGoals: (goals: GoalId[]) => void;
  /** Replace a picked goal with one not picked, from `day` (YYYY-MM-DD) onward. */
  swapGoal: (from: GoalId, to: GoalId, day: string) => void;
  /** Set a goal's weekly target from the week whose Monday is `from` (YYYY-MM-DD) onward. */
  setGoalTarget: (goal: GoalId, target: number, from: string) => void;
  /** Apply and store one of a goal review's offers. Only the first answer for a week counts. */
  answerCheckIn: (goal: GoalId, answer: CheckInAnswer) => void;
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

const initial = {
  onboardingDone: false,
  goals: [] as GoalId[],
  goalTargets: {} as GoalTargets,
  goalSpans: {} as GoalSpans,
  goalCheckIns: {} as GoalCheckIns,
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
    (set, get) => ({
      ...initial,
      setGoals: (goals) =>
        set({ goals: goals.slice(0, MAX_GOALS), goalSpans: {}, goalTargets: {}, goalCheckIns: {} }),
      swapGoal: (from, to, day) =>
        set((s) =>
          s.goals.includes(from) && !s.goals.includes(to)
            ? {
                goals: s.goals.map((g) => (g === from ? to : g)),
                goalSpans: swapSpans(s.goalSpans, from, to, day),
              }
            : s,
        ),
      setGoalTarget: (goal, target, from) =>
        set((s) => ({ goalTargets: withTarget(s.goalTargets, goal, target, from) })),
      answerCheckIn: (goal, answer) => {
        const { goals, goalCheckIns, setGoalTarget, swapGoal } = get();
        if (!goals.includes(goal) || goalCheckIns[goal]?.week === answer.week) return;
        if (answer.choice === 'swap') {
          if (goals.includes(answer.to)) return;
          swapGoal(goal, answer.to, answer.starts);
        } else if (answer.choice !== 'keep') {
          setGoalTarget(goal, answer.target, answer.starts);
        }
        set({ goalCheckIns: { ...goalCheckIns, [goal]: answer } });
      },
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
      version: STORE_VERSION,
      migrate: (persisted, version) => migrateAppState<AppState>(persisted, version),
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
