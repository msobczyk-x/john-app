import type { CompanionMood } from '@/domain/companion/mood';

import type { CompanionWidgetProps } from './types';

const FACES: Record<CompanionMood, string> = { happy: '😊', neutral: '😐', sleepy: '😴' };
const TITLES: Record<CompanionMood, (name: string) => string> = {
  happy: (n) => `${n} is thriving`,
  neutral: (n) => `${n} is a bit worried`,
  sleepy: (n) => `${n} is napping`,
};

export type SnapshotInput = {
  name: string;
  mood: CompanionMood;
  streak: number;
  level: number;
  baselineDaysLeft: number;
  baselineDays: number;
  budgets: { name: string; used: number; limit: number }[];
};

/** Pre-formats everything the widget shows (layouts cannot compute). */
export function widgetSnapshot(i: SnapshotInput): CompanionWidgetProps {
  return {
    face: FACES[i.mood],
    title: TITLES[i.mood](i.name),
    budget: budgetLine(i),
    streak: i.streak,
    level: i.level,
  };
}

function budgetLine(i: SnapshotInput): string {
  if (i.budgets.length === 0) return 'No limits yet';
  if (i.baselineDaysLeft > 0) {
    return `Baseline week · day ${i.baselineDays - i.baselineDaysLeft + 1} of ${i.baselineDays}`;
  }
  const reached = i.budgets.find((b) => b.used >= b.limit);
  if (reached) return `${reached.name} limit reached`;
  const tightest = [...i.budgets].sort((a, b) => a.limit - a.used - (b.limit - b.used))[0];
  return `${tightest.name} · ${tightest.limit - tightest.used} min left`;
}
