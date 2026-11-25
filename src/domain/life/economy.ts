import type { DaySummary } from '../gamification/summary';
import { intervalMinutes } from '../time';
import { improvement } from './baseline';
import type { LifeBlock } from './schedule';

export const PAY_PER_HOUR = 100;
export const STREAK_BONUS_PER_DAY = 0.01;
export const STREAK_BONUS_MAX_DAYS = 30;
/** Each unlock that day takes this share of the bonus (never of the base pay). */
export const UNLOCK_BONUS_CUT = 0.25;
export const LIFE_POINTS = { limitKept: 20, noUnlocks: 10 } as const;

export function improvementMultiplier(improvementShare: number): number {
  return 1 + improvementShare;
}

export function streakMultiplier(streak: number): number {
  return 1 + STREAK_BONUS_PER_DAY * Math.min(Math.max(0, streak), STREAK_BONUS_MAX_DAYS);
}

/** Share of the bonus a day keeps after its unlocks; an emergency pass spends all of it. */
export function bonusKept(unlocks: number, hardPasses: number): number {
  if (hardPasses > 0) return 0;
  return Math.max(0, 1 - UNLOCK_BONUS_CUT * unlocks);
}

/**
 * Base pay boosted by the multipliers. Unlocks shrink the boost only, so a
 * slip never makes John earn less than his base pay.
 */
export function payout(base: number, multiplier: number, kept: number): number {
  return Math.round(base * (1 + (multiplier - 1) * kept));
}

/** Work hours on the calendar day `start` (local midnight), by the blocks that start that day. */
export function workHours(blocks: LifeBlock[], start: number, until?: number): number {
  const date = new Date(start);
  const weekday = date.getDay() + 1;
  let minutes = 0;
  for (const b of blocks) {
    if (b.kind !== 'work') continue;
    if (b.weekdays && !b.weekdays.includes(weekday)) continue;
    const from = new Date(start);
    from.setHours(b.start.hour, b.start.minute, 0, 0);
    const length = intervalMinutes(b.start, b.end);
    const elapsed = until === undefined ? length : (until - from.getTime()) / 60000;
    minutes += Math.min(length, Math.max(0, elapsed));
  }
  return minutes / 60;
}

export type DayPay = {
  day: string;
  final: boolean;
  workHours: number;
  improvement: number;
  /** Streak going into the day. */
  streak: number;
  multiplier: number;
  bonusKept: number;
  money: number;
  lifePoints: number;
};

export type EconomyInput = {
  summaries: DaySummary[];
  /** Streak at the end of each finished day (`computeStreak().afterDay`). */
  streakAfterDay: Record<string, number>;
  baseline: number | null;
  goal: number | null;
  day: LifeBlock[];
  now: number;
};

/** What John earned each day. Today is an estimate so far; it is paid once the day ends. */
export function dailyPay(input: EconomyInput): DayPay[] {
  const { summaries, streakAfterDay, baseline, goal, day, now } = input;
  let previous: string | null = null;
  return summaries.map((s) => {
    const streak = previous ? (streakAfterDay[previous] ?? 0) : 0;
    previous = s.day;
    const hours = workHours(day, s.start, s.final ? undefined : now);
    const share = s.baseline ? 0 : improvement(s.totalUsed, baseline, goal);
    const multiplier = improvementMultiplier(share) * streakMultiplier(streak);
    const kept = bonusKept(s.unlocks, s.hardPasses);
    const limitKept = s.groups.length > 0 && s.groups.every((g) => !g.reached);
    const points =
      (limitKept ? LIFE_POINTS.limitKept : 0) +
      (s.unlocks === 0 && s.hardPasses === 0 ? LIFE_POINTS.noUnlocks : 0);
    return {
      day: s.day,
      final: s.final,
      workHours: hours,
      improvement: share,
      streak,
      multiplier,
      bonusKept: kept,
      money: payout(hours * PAY_PER_HOUR, multiplier, kept),
      lifePoints: payout(points, multiplier, kept),
    };
  });
}

export type Wallet = { money: number; lifePoints: number; earnedMoney: number };

/** Paid days minus what was spent. Purchases never exceed earnings, so this stays ≥ 0. */
export function wallet(pay: DayPay[], spent: { money: number; lifePoints: number }): Wallet {
  const paid = pay.filter((p) => p.final);
  const earnedMoney = paid.reduce((sum, p) => sum + p.money, 0);
  const earnedPoints = paid.reduce((sum, p) => sum + p.lifePoints, 0);
  return {
    money: Math.max(0, earnedMoney - spent.money),
    lifePoints: Math.max(0, earnedPoints - spent.lifePoints),
    earnedMoney,
  };
}
