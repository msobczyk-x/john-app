import { computeStreak } from '../gamification/streaks';
import type { DaySummary } from '../gamification/summary';
import { improvement, MAX_IMPROVEMENT, rollingBaseline, weeklyReclaimed } from '../life/baseline';
import {
  bonusKept,
  dailyPay,
  improvementMultiplier,
  payout,
  streakMultiplier,
  wallet,
  workHours,
} from '../life/economy';
import { happiness, HAPPINESS_FLOOR, HAPPINESS_START } from '../life/happiness';
import { DEFAULT_DAY } from '../life/schedule';
import { canBuy, furnishing, ownedHobbies, type Purchase, spent } from '../life/shop';

/** 2026-11-02 is a Monday. */
const start = (i: number) => new Date(2026, 10, 2 + i).getTime();

function summary(i: number, over: Partial<DaySummary> = {}): DaySummary {
  return {
    day: `2026-11-${String(2 + i).padStart(2, '0')}`,
    start: start(i),
    final: true,
    baseline: false,
    groups: [{ groupId: 'd', used: 180, limit: 240, reached: false }],
    totalUsed: 180,
    urgesResisted: 0,
    unlocks: 0,
    mediumUnlocks: 0,
    hardPasses: 0,
    brokeEnforcement: false,
    vacation: false,
    success: true,
    ...over,
  };
}

describe('payout', () => {
  it('reproduces the worked example: 50% better, 7-day streak, 6 h → 963 coins', () => {
    const multiplier = improvementMultiplier(improvement(180, 360, null)) * streakMultiplier(7);
    expect(multiplier).toBeCloseTo(1.605);
    expect(payout(6 * 100, multiplier, bonusKept(0, 0))).toBe(963);
  });

  it('caps both multipliers', () => {
    expect(improvement(0, 360, null)).toBe(MAX_IMPROVEMENT);
    expect(streakMultiplier(365)).toBeCloseTo(1.3);
    expect(improvement(500, 360, null)).toBe(0);
  });

  it('keeps the full improvement bonus once the goal is reached', () => {
    expect(improvement(110, 120, 120)).toBe(MAX_IMPROVEMENT);
    expect(improvement(110, 120, null)).toBeCloseTo(10 / 120);
  });

  it('lets unlocks shrink the bonus but never the base pay', () => {
    expect(payout(600, 1.6, bonusKept(1, 0))).toBe(870);
    expect(payout(600, 1.6, bonusKept(9, 0))).toBe(600);
    expect(payout(600, 1.6, bonusKept(0, 1))).toBe(600);
  });
});

describe('work hours', () => {
  it('counts weekday work blocks and the elapsed part of today', () => {
    expect(workHours(DEFAULT_DAY, start(0))).toBe(8);
    expect(workHours(DEFAULT_DAY, start(5))).toBe(0); // Saturday
    expect(workHours(DEFAULT_DAY, start(0), start(0) + 11.5 * 3600_000)).toBe(2.5);
  });

  it('skips work before John moved in', () => {
    const joined = start(0) + 11 * 3600_000;
    expect(workHours(DEFAULT_DAY, start(0), start(0) + 12 * 3600_000, joined)).toBe(1);
    expect(workHours(DEFAULT_DAY, start(0), undefined, joined)).toBe(6);
  });
});

describe('dailyPay and wallet', () => {
  const summaries = [
    summary(0, { baseline: true, totalUsed: 360 }),
    summary(1),
    summary(2, { unlocks: 2 }),
    summary(3, { final: false }),
  ];
  const pay = dailyPay({
    summaries,
    streakAfterDay: computeStreak(summaries).afterDay,
    baseline: 360,
    goal: null,
    day: DEFAULT_DAY,
    now: start(3) + 12 * 3600_000,
  });

  it('pays base during the baseline week and boosts the days after', () => {
    expect(pay.map((p) => p.money)).toEqual([800, 1212, 1012, 464]);
    expect(pay.map((p) => p.streak)).toEqual([0, 1, 2, 3]);
  });

  it('pays only finished days into the wallet', () => {
    expect(wallet(pay, { money: 500, lifePoints: 0 })).toEqual({
      money: 800 + 1212 + 1012 - 500,
      lifePoints: pay.slice(0, 3).reduce((s, p) => s + p.lifePoints, 0),
      earnedMoney: 3024,
    });
  });
});

describe('happiness', () => {
  it('starts warm and never drops below content', () => {
    expect(happiness([])).toBe(HAPPINESS_START);
    const rough = [1, 2, 3].map((i) =>
      summary(i, { unlocks: 3, groups: [{ groupId: 'd', used: 60, limit: 60, reached: true }] }),
    );
    expect(happiness(rough)).toBe(HAPPINESS_FLOOR);
    expect(happiness([summary(1), summary(2)])).toBe(100);
  });
});

describe('weekly time reclaimed', () => {
  it('sums the last 7 finished days below the baseline', () => {
    const days = [
      summary(0, { baseline: true, totalUsed: 0 }),
      ...Array.from({ length: 8 }, (_, i) => summary(i + 1, { totalUsed: 300 })),
      summary(9, { totalUsed: 500 }),
      summary(10, { final: false, totalUsed: 0 }),
    ];
    expect(weeklyReclaimed(days, 360)).toBe(6 * 60);
    expect(weeklyReclaimed(days, null)).toBe(0);
  });
});

describe('rolling baseline', () => {
  it('averages finished days after the baseline week', () => {
    expect(
      rollingBaseline([summary(0, { baseline: true, totalUsed: 999 }), summary(1), summary(2)]),
    ).toBe(180);
  });
});

describe('shop', () => {
  const purchases: Purchase[] = [
    { itemId: 'plant-small', currency: 'money', price: 300, timestamp: 1 },
    { itemId: 'monstera', currency: 'money', price: 2400, timestamp: 2 },
    { itemId: 'hobby:guitar', currency: 'lifePoints', price: 60, timestamp: 3 },
  ];

  it('totals spending per currency', () => {
    expect(spent(purchases)).toEqual({ money: 2700, lifePoints: 60 });
  });

  it('shows the latest item per slot and keeps owned hobbies', () => {
    expect(furnishing(purchases).floorLeft?.id).toBe('monstera');
    expect(ownedHobbies(purchases)).toEqual(['reading', 'guitar']);
  });

  it('rejects items already owned or too expensive', () => {
    expect(canBuy('monstera', 2400, 5000, purchases)).toEqual({ ok: false, reason: 'owned' });
    expect(canBuy('armchair', 3500, 3000, purchases)).toEqual({
      ok: false,
      reason: 'too-expensive',
    });
    expect(canBuy('armchair', 3500, 3500, purchases)).toEqual({ ok: true });
  });
});
