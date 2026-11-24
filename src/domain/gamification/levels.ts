/** XP needed to reach a level: 0, 50, 200, 450, 800, … (quadratic, so levels slow down). */
export const LEVEL_STEP_XP = 50;

export function xpForLevel(level: number): number {
  return LEVEL_STEP_XP * (level - 1) ** 2;
}

export function levelForXp(xp: number): number {
  return Math.floor(Math.sqrt(Math.max(0, xp) / LEVEL_STEP_XP)) + 1;
}

export type LevelProgress = { level: number; into: number; needed: number; ratio: number };

export function levelProgress(xp: number): LevelProgress {
  const level = levelForXp(xp);
  const floor = xpForLevel(level);
  const needed = xpForLevel(level + 1) - floor;
  const into = Math.max(0, xp) - floor;
  return { level, into, needed, ratio: into / needed };
}
