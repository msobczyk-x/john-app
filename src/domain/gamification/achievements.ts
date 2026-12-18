/** Running totals over finished days, as the story walks them. */
export type ProgressStats = {
  bestStreak: number;
  goodDays: number;
  urgesTotal: number;
  baselineDone: boolean;
  minutesSaved: number;
};

export type AchievementDef = {
  id: string;
  title: string;
  description: string;
  unlocked: (s: ProgressStats) => boolean;
};

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first-good-day',
    title: 'First good day',
    description: 'Kept every limit for a full day.',
    unlocked: (s) => s.goodDays >= 1,
  },
  {
    id: 'baseline',
    title: 'Know thyself',
    description: 'Finished the baseline week.',
    unlocked: (s) => s.baselineDone,
  },
  {
    id: 'urges-10',
    title: 'Shield up',
    description: 'Resisted 10 urges.',
    unlocked: (s) => s.urgesTotal >= 10,
  },
  {
    id: 'urges-100',
    title: 'Fortress',
    description: 'Resisted 100 urges.',
    unlocked: (s) => s.urgesTotal >= 100,
  },
  {
    id: 'streak-7',
    title: 'One week strong',
    description: 'A 7-day streak.',
    unlocked: (s) => s.bestStreak >= 7,
  },
  {
    id: 'streak-30',
    title: 'Unstoppable',
    description: 'A 30-day streak.',
    unlocked: (s) => s.bestStreak >= 30,
  },
  {
    id: 'saved-10h',
    title: 'Time reclaimed',
    description: 'Saved 10 hours versus your baseline.',
    unlocked: (s) => s.minutesSaved >= 600,
  },
];
