export type CompanionMood = 'happy' | 'neutral' | 'sleepy';

/**
 * How the companion feels about today: happy while every budget has room,
 * neutral when one is nearly spent, sleepy once a limit has been hit.
 */
export function moodFromBudgets(progress: number[]): CompanionMood {
  if (progress.some((p) => p >= 1)) return 'sleepy';
  if (progress.some((p) => p >= 0.8)) return 'neutral';
  return 'happy';
}
