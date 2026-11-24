import type { CompanionMood } from '@/domain/companion/mood';

export type { CompanionMood };

/** Mood → mouth curvature (-1 frown … 1 smile) and how open the eyes are (0…1). */
export const moodPose: Record<CompanionMood, { smile: number; eyeOpen: number }> = {
  happy: { smile: 1, eyeOpen: 1 },
  neutral: { smile: 0.15, eyeOpen: 0.9 },
  sleepy: { smile: 0.05, eyeOpen: 0.08 },
};
