import type { LifeEvent, LifeRule } from './types';
import type { DaySummary } from '../../gamification/summary';
import { DAY_MS, startOfDay } from '../../time';

export type WishId = 'calm-evenings' | 'good-days' | 'hold-the-line' | 'cut-back' | 'urges';

export type Wish = {
  id: WishId;
  /** John's voice, e.g. "I want to finish a book this week." */
  want: string;
  /** What the user does, e.g. "Keep the free-time limit on 4 days." */
  how: string;
  target: number;
  lifePoints: number;
  /** Progress toward `target` from the days of the wish week. Only finished, ordinary days count. */
  progress: (days: DaySummary[], baseline: number | null) => number;
};

/** Finished days that are not settling in and not a day off. */
const counted = (days: DaySummary[]) => days.filter((d) => d.final && !d.baseline && !d.vacation);
const limitKept = (d: DaySummary) => d.groups.length > 0 && d.groups.every((g) => !g.reached);

export const WISHES: readonly Wish[] = [
  {
    id: 'calm-evenings',
    want: 'I want to finish a book this week.',
    how: 'Keep the free-time limit on 4 days.',
    target: 4,
    lifePoints: 60,
    progress: (days) => counted(days).filter(limitKept).length,
  },
  {
    id: 'good-days',
    want: 'I want to call my mum a few times this week.',
    how: 'Have 3 good days: every limit kept, no emergency pass.',
    target: 3,
    lifePoints: 60,
    progress: (days) => counted(days).filter((d) => d.success).length,
  },
  {
    id: 'hold-the-line',
    want: 'I want a few calm, focused days at work.',
    how: 'Go 3 days without unlocking anything.',
    target: 3,
    lifePoints: 50,
    progress: (days) => counted(days).filter((d) => d.unlocks === 0 && d.hardPasses === 0).length,
  },
  {
    id: 'cut-back',
    want: 'I want to cook something new this week.',
    how: 'Use your limited apps 20% less than usual on 3 days.',
    target: 3,
    lifePoints: 80,
    progress: (days, baseline) =>
      baseline === null || baseline === 0
        ? 0
        : counted(days).filter((d) => d.totalUsed <= baseline * 0.8).length,
  },
  {
    id: 'urges',
    want: 'I want to go for walks and leave my phone at home.',
    how: 'Tap "Let him work" on the block screen 5 times.',
    target: 5,
    lifePoints: 50,
    progress: (days) => counted(days).reduce((sum, d) => sum + d.urgesResisted, 0),
  },
];

/** Monday 00:00 of the week containing `ts`. */
export function weekStart(ts: number): number {
  const d = new Date(startOfDay(ts));
  const offset = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - offset);
  return d.getTime();
}

/** Each week John wishes for one thing, rotating through the list. */
export function wishForWeek(start: number): Wish {
  const index = Math.floor(start / (7 * DAY_MS));
  return WISHES[((index % WISHES.length) + WISHES.length) % WISHES.length];
}

export type WishStatus = { wish: Wish; weekStart: number; progress: number; done: boolean };

/** Days grouped by the week they fall in, oldest week first. */
function byWeek(summaries: DaySummary[]): Map<number, DaySummary[]> {
  const weeks = new Map<number, DaySummary[]>();
  for (const s of summaries) {
    const start = weekStart(s.start);
    weeks.set(start, [...(weeks.get(start) ?? []), s]);
  }
  return weeks;
}

/** John settles in first: a week with any settling-in day has no wish. */
const hasWish = (days: DaySummary[]) => days.length > 0 && !days.some((d) => d.baseline);

/** This week's wish and how far along it is, or null while John is settling in. */
export function currentWish(
  summaries: DaySummary[],
  baseline: number | null,
  now: number,
): WishStatus | null {
  const start = weekStart(now);
  const days = byWeek(summaries).get(start) ?? [];
  if (!hasWish(days)) return null;
  const wish = wishForWeek(start);
  const progress = Math.min(wish.target, wish.progress(days, baseline));
  return { wish, weekStart: start, progress, done: progress >= wish.target };
}

/** A wish comes true on the first finished day its week reaches the target. A missed one is just let go. */
export const wishesRule: LifeRule = ({ summaries, baseline }) => {
  const events: LifeEvent[] = [];
  for (const [start, days] of byWeek(summaries)) {
    if (!hasWish(days)) continue;
    const wish = wishForWeek(start);
    const day = days.find(
      (d, i) => d.final && wish.progress(days.slice(0, i + 1), baseline) >= wish.target,
    );
    if (!day) continue;
    events.push({
      id: `wish:${day.day}:${wish.id}`,
      day: day.day,
      kind: 'wish',
      wish: wish.id,
      lifePoints: wish.lifePoints,
    });
  }
  return events;
};
