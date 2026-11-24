import type { DaySummary } from './summary';

export type CompanionStage = 0 | 1 | 2 | 3;
export type Accessory = 'sprout' | 'scarf' | 'flower' | 'crown';

export const STAGE_LEVELS: readonly number[] = [1, 3, 6, 10];
export const ACCESSORY_LEVELS: { accessory: Accessory; level: number }[] = [
  { accessory: 'sprout', level: 2 },
  { accessory: 'scarf', level: 4 },
  { accessory: 'flower', level: 7 },
  { accessory: 'crown', level: 12 },
];

export function stageForLevel(level: number): CompanionStage {
  let stage = 0;
  STAGE_LEVELS.forEach((min, i) => {
    if (level >= min) stage = i;
  });
  return stage as CompanionStage;
}

export function accessoriesForLevel(level: number): Accessory[] {
  return ACCESSORY_LEVELS.filter((a) => level >= a.level).map((a) => a.accessory);
}

const HEALTH_START = 70;
const HEALTH_GAIN = 15;
const HEALTH_LOSS = 25;
const HEALTH_MIN = 10;
const HEALTH_WINDOW_DAYS = 14;

/**
 * Health over the last two weeks: good days lift it, missed days drop it, but
 * it never hits zero, and two good days undo a bad one.
 */
export function healthFromHistory(summaries: DaySummary[], frozenDays: string[]): number {
  const frozen = new Set(frozenDays);
  let health = HEALTH_START;
  for (const s of summaries.filter((d) => d.final).slice(-HEALTH_WINDOW_DAYS)) {
    if (s.success) health += HEALTH_GAIN;
    else if (!frozen.has(s.day)) health -= HEALTH_LOSS;
    health = Math.min(100, Math.max(HEALTH_MIN, health));
  }
  return health;
}

export const MAX_PLANTS = 7;

/** One plant in the garden per good day in the last two weeks. */
export function gardenPlants(summaries: DaySummary[]): number {
  const recent = summaries.filter((d) => d.final).slice(-HEALTH_WINDOW_DAYS);
  return Math.min(MAX_PLANTS, recent.filter((d) => d.success).length);
}
