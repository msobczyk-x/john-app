import { improvement } from './baseline';
import { raiseFor, type RankId } from './career';
import { blockHours, type LifeBlock } from './schedule';
import type { DaySummary } from '../gamification/summary';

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

export type DayPay = {
  day: string;
  final: boolean;
  workHours: number;
  improvement: number;
  /** Streak going into the day. */
  streak: number;
  /** Rank going into the day; its raise is part of the base pay. */
  rank: RankId;
  multiplier: number;
  bonusKept: number;
  money: number;
  lifePoints: number;
};

export type EconomyInput = {
  summaries: DaySummary[];
  /** Streak at the end of each finished day (`computeStreak().afterDay`). */
  streakAfterDay: Record<string, number>;
  /** Rank going into each day (`careerByDay`); days missing from it pay as an intern. */
  rankByDay: Record<string, RankId>;
  baseline: number | null;
  goal: number | null;
  day: LifeBlock[];
  now: number;
  /** When John moved in: work before that is not his. */
  startedAt?: number;
};

/** What John earned each day. Today is an estimate so far; it is paid once the day ends. */
export function dailyPay(input: EconomyInput): DayPay[] {
  const { summaries, streakAfterDay, rankByDay, baseline, goal, day, now, startedAt } = input;
  let previous: string | null = null;
  return summaries.map((s) => {
    const streak = previous ? (streakAfterDay[previous] ?? 0) : 0;
    previous = s.day;
    // John is off on vacation days: no pay, and nothing taken away either.
    const hours = s.vacation
      ? 0
      : blockHours(day, 'work', s.start, { until: s.final ? undefined : now, since: startedAt });
    const rank = rankByDay[s.day] ?? 'intern';
    const raise = raiseFor(rank);
    const share = s.baseline ? 0 : improvement(s.totalUsed, baseline, goal);
    const multiplier = improvementMultiplier(share) * streakMultiplier(streak);
    const kept = bonusKept(s.unlocks, s.hardPasses);
    const limitKept = s.groups.length > 0 && s.groups.every((g) => !g.reached);
    const points = s.vacation
      ? 0
      : (limitKept ? LIFE_POINTS.limitKept : 0) +
        (s.unlocks === 0 && s.hardPasses === 0 ? LIFE_POINTS.noUnlocks : 0);
    return {
      day: s.day,
      final: s.final,
      workHours: hours,
      improvement: share,
      streak,
      rank,
      multiplier,
      bonusKept: kept,
      money: payout(hours * PAY_PER_HOUR * (1 + raise), multiplier, kept),
      lifePoints: payout(points, multiplier, kept),
    };
  });
}

export type Wallet = { money: number; lifePoints: number; earnedMoney: number };

/**
 * Paid days plus story rewards (`eventRewards`), minus what was spent.
 * Purchases never exceed earnings, so this stays ≥ 0.
 */
export function wallet(
  pay: DayPay[],
  spent: { money: number; lifePoints: number },
  rewards: { lifePoints: number },
): Wallet {
  const paid = pay.filter((p) => p.final);
  const earnedMoney = paid.reduce((sum, p) => sum + p.money, 0);
  const earnedPoints = paid.reduce((sum, p) => sum + p.lifePoints, 0) + rewards.lifePoints;
  return {
    money: Math.max(0, earnedMoney - spent.money),
    lifePoints: Math.max(0, earnedPoints - spent.lifePoints),
    earnedMoney,
  };
}

export type PayBreakdown = {
  /** Hours worked × the hourly rate. */
  base: number;
  raisePct: number;
  /** Coins the rank's raise adds; part of the base pay, so unlocks never touch it. */
  raiseBonus: number;
  improvementPct: number;
  streakPct: number;
  /** Coins added for cutting back, before unlocks. */
  improvementBonus: number;
  /** Coins added for the streak, before unlocks. */
  streakBonus: number;
  /** Bonus coins the day's unlocks took back. */
  bonusLost: number;
  /** `base + raiseBonus + improvementBonus + streakBonus − bonusLost`, equal to `pay.money`. */
  total: number;
};

/** How a day's pay was put together, in coins that add up to what John got. */
export function payBreakdown(pay: DayPay): PayBreakdown {
  const exactBase = pay.workHours * PAY_PER_HOUR;
  const raise = raiseFor(pay.rank);
  const raisedBase = exactBase * (1 + raise);
  const base = Math.round(exactBase);
  const raiseBonus = Math.round(raisedBase) - base;
  const streakPct = streakMultiplier(pay.streak) - 1;
  const full = Math.round(raisedBase * pay.multiplier);
  const improvementBonus = Math.round(raisedBase * pay.improvement);
  const streakBonus = Math.max(0, full - base - raiseBonus - improvementBonus);
  return {
    base,
    raisePct: Math.round(raise * 100),
    raiseBonus,
    improvementPct: Math.round(pay.improvement * 100),
    streakPct: Math.round(streakPct * 100),
    improvementBonus,
    streakBonus,
    bonusLost: Math.max(0, base + raiseBonus + improvementBonus + streakBonus - pay.money),
    total: pay.money,
  };
}
