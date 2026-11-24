import { DAY_MS, startOfDay } from '../time';
import type { DaySummary } from './summary';

export type ChallengeDef = {
  id: string;
  emoji: string;
  title: string;
  description: string;
  target: number;
  reward: number;
  /** Progress toward `target` from the days of the challenge week. */
  progress: (days: DaySummary[], baseline: number | null) => number;
};

export const CHALLENGES: ChallengeDef[] = [
  {
    id: 'good-days-5',
    emoji: '🌱',
    title: 'Five good days',
    description: 'Stay under every limit on 5 days this week.',
    target: 5,
    reward: 80,
    progress: (days) => days.filter((d) => d.final && d.success).length,
  },
  {
    id: 'urges-10',
    emoji: '🛡️',
    title: 'Resist 10 urges',
    description: 'Tap "I\'ll skip it" on the block screen 10 times.',
    target: 10,
    reward: 60,
    progress: (days) => days.reduce((sum, d) => sum + d.urgesResisted, 0),
  },
  {
    id: 'no-unlocks-3',
    emoji: '🔒',
    title: 'Hold the line',
    description: 'Go 3 days without unlocking anything.',
    target: 3,
    reward: 60,
    progress: (days) =>
      days.filter((d) => d.final && d.unlocks === 0 && d.hardPasses === 0 && !d.baseline).length,
  },
  {
    id: 'cut-20',
    emoji: '✂️',
    title: 'Cut 20%',
    description: 'Use your limited apps 20% less than your baseline on 4 days.',
    target: 4,
    reward: 100,
    progress: (days, baseline) =>
      baseline === null || baseline === 0
        ? 0
        : days.filter((d) => d.final && !d.baseline && d.totalUsed <= baseline * 0.8).length,
  },
];

/** Monday 00:00 of the week containing `ts`. */
export function weekStart(ts: number): number {
  const d = new Date(startOfDay(ts));
  const offset = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - offset);
  return d.getTime();
}

/** Each week features one challenge, rotating through the list. */
export function challengeForWeek(start: number): ChallengeDef {
  const index = Math.floor(start / (7 * DAY_MS));
  return CHALLENGES[((index % CHALLENGES.length) + CHALLENGES.length) % CHALLENGES.length];
}

export type ChallengeStatus = {
  def: ChallengeDef;
  weekStart: number;
  progress: number;
  done: boolean;
};

export function evaluateWeek(
  summaries: DaySummary[],
  start: number,
  baseline: number | null,
): ChallengeStatus {
  const def = challengeForWeek(start);
  const end = start + 7 * DAY_MS + DAY_MS / 2; // half a day of slack for DST weeks
  const days = summaries.filter((s) => s.start >= start && s.start < end);
  const progress = Math.min(def.target, def.progress(days, baseline));
  return { def, weekStart: start, progress, done: progress >= def.target };
}

/** Every week since history began, oldest first; the last entry is this week. */
export function challengeHistory(
  summaries: DaySummary[],
  baseline: number | null,
): ChallengeStatus[] {
  if (summaries.length === 0) return [];
  const result: ChallengeStatus[] = [];
  const last = weekStart(summaries.at(-1)!.start);
  for (let start = weekStart(summaries[0].start); start <= last;) {
    result.push(evaluateWeek(summaries, start, baseline));
    const next = new Date(start);
    next.setDate(next.getDate() + 7);
    start = next.getTime();
  }
  return result;
}
