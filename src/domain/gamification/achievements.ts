export type ProgressStats = {
  level: number;
  bestStreak: number;
  goodDays: number;
  urgesTotal: number;
  challengesDone: number;
  baselineDone: boolean;
  minutesSaved: number;
};

export type AchievementDef = {
  id: string;
  emoji: string;
  title: string;
  description: string;
  unlocked: (s: ProgressStats) => boolean;
};

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first-good-day',
    emoji: '🌤️',
    title: 'First good day',
    description: 'Kept every limit for a full day.',
    unlocked: (s) => s.goodDays >= 1,
  },
  {
    id: 'baseline',
    emoji: '📏',
    title: 'Know thyself',
    description: 'Finished the baseline week.',
    unlocked: (s) => s.baselineDone,
  },
  {
    id: 'urges-10',
    emoji: '🛡️',
    title: 'Shield up',
    description: 'Resisted 10 urges.',
    unlocked: (s) => s.urgesTotal >= 10,
  },
  {
    id: 'urges-100',
    emoji: '🏰',
    title: 'Fortress',
    description: 'Resisted 100 urges.',
    unlocked: (s) => s.urgesTotal >= 100,
  },
  {
    id: 'streak-7',
    emoji: '🔥',
    title: 'One week strong',
    description: 'A 7-day streak.',
    unlocked: (s) => s.bestStreak >= 7,
  },
  {
    id: 'streak-30',
    emoji: '🌋',
    title: 'Unstoppable',
    description: 'A 30-day streak.',
    unlocked: (s) => s.bestStreak >= 30,
  },
  {
    id: 'level-5',
    emoji: '⭐',
    title: 'Rising star',
    description: 'Reached level 5.',
    unlocked: (s) => s.level >= 5,
  },
  {
    id: 'challenge-1',
    emoji: '🏅',
    title: 'Challenger',
    description: 'Completed a weekly challenge.',
    unlocked: (s) => s.challengesDone >= 1,
  },
  {
    id: 'saved-10h',
    emoji: '⏳',
    title: 'Time reclaimed',
    description: 'Saved 10 hours versus your baseline.',
    unlocked: (s) => s.minutesSaved >= 600,
  },
];

export function unlockedAchievements(stats: ProgressStats): string[] {
  return ACHIEVEMENTS.filter((a) => a.unlocked(stats)).map((a) => a.id);
}
