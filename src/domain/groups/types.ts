import type { ClockTime } from '../time';

export type FrictionMode = 'soft' | 'medium' | 'hard';

export type GroupSchedule = {
  id: string;
  label: string;
  start: ClockTime;
  end: ClockTime;
  /** 1 = Sunday … 7 = Saturday. Omitted = every day. */
  weekdays?: number[];
};

export type AppGroup = {
  id: string;
  name: string;
  emoji: string;
  /** Native SelectionStore id holding the picked apps. */
  selectionId: string;
  dailyLimitMin: number;
  schedules: GroupSchedule[];
  friction: FrictionMode;
  enabled: boolean;
  createdAt: number;
};

export const FRICTION_MODES: { mode: FrictionMode; title: string; blurb: string }[] = [
  {
    mode: 'soft',
    title: 'Soft',
    blurb: 'Breathe for 30s, then 5 minutes. Each unlock waits longer.',
  },
  {
    mode: 'medium',
    title: 'Medium',
    blurb: 'Write why you need it. Each unlock trims John’s bonus.',
  },
  { mode: 'hard', title: 'Hard', blurb: 'No unlocks until tomorrow. One emergency pass a week.' },
];

export const GROUP_PRESETS: Pick<AppGroup, 'name' | 'emoji' | 'dailyLimitMin' | 'friction'>[] = [
  { name: 'Social', emoji: '💬', dailyLimitMin: 30, friction: 'soft' },
  { name: 'Video', emoji: '🎬', dailyLimitMin: 45, friction: 'medium' },
  { name: 'Games', emoji: '🎮', dailyLimitMin: 30, friction: 'soft' },
];

export const BEDTIME_PRESET: Omit<GroupSchedule, 'id'> = {
  label: 'Bedtime',
  start: { hour: 23, minute: 0 },
  end: { hour: 7, minute: 0 },
};
