import { challengeForWeek, CHALLENGES, evaluateWeek, weekStart } from '../gamification/challenges';
import {
  accessoriesForLevel,
  gardenPlants,
  healthFromHistory,
  stageForLevel,
} from '../gamification/companion';
import { levelForXp, levelProgress, xpForLevel } from '../gamification/levels';
import { computeProgress } from '../gamification/progress';
import { computeStreak, MAX_FREEZES } from '../gamification/streaks';
import { baselineMinutes, buildDaySummaries, type DaySummary } from '../gamification/summary';
import { mediumUnlockCost, totalXp, XP, xpForDay } from '../gamification/xp';
import type { AppGroup } from '../groups/types';
import { dayKey } from '../time';

const group: AppGroup = {
  id: 'g1',
  name: 'Social',
  emoji: '💬',
  selectionId: 'sel',
  dailyLimitMin: 30,
  schedules: [],
  friction: 'soft',
  enabled: true,
  createdAt: 0,
};

const at = (day: number, hour = 12) => new Date(2026, 10, 2 + day, hour).getTime();

function summary(over: Partial<DaySummary> = {}): DaySummary {
  return {
    day: '2026-11-02',
    start: at(0, 0),
    final: true,
    baseline: false,
    groups: [{ groupId: 'g1', used: 10, limit: 30, reached: false }],
    totalUsed: 10,
    urgesResisted: 0,
    unlocks: 0,
    mediumUnlocks: 0,
    hardPasses: 0,
    brokeEnforcement: false,
    success: true,
    ...over,
  };
}

const days = (pattern: string) =>
  [...pattern].map((c, i) => summary({ day: `d${i}`, success: c === '✓', final: c !== '·' }));

describe('levels', () => {
  it('grows quadratically', () => {
    expect([1, 2, 3, 4].map(xpForLevel)).toEqual([0, 50, 200, 450]);
    expect(levelForXp(0)).toBe(1);
    expect(levelForXp(49)).toBe(1);
    expect(levelForXp(50)).toBe(2);
    expect(levelForXp(450)).toBe(4);
  });

  it('reports progress inside a level', () => {
    expect(levelProgress(125)).toEqual({ level: 2, into: 75, needed: 150, ratio: 0.5 });
  });
});

describe('streaks', () => {
  it('counts consecutive good days and ignores the unfinished day', () => {
    const s = computeStreak(days('✓✓✗✓✓✓·'));
    expect(s).toMatchObject({ current: 3, best: 3 });
  });

  it('earns a freeze every 7 days and spends it on a miss', () => {
    const s = computeStreak(days('✓✓✓✓✓✓✓✗✓'));
    expect(s.current).toBe(8);
    expect(s.freezes).toBe(0);
    expect(s.frozenDays).toEqual(['d7']);
  });

  it('caps freezes', () => {
    expect(computeStreak(days('✓'.repeat(28))).freezes).toBe(MAX_FREEZES);
  });

  it('records milestones', () => {
    expect(computeStreak(days('✓'.repeat(8))).milestones).toEqual([3, 7]);
  });

  it('flags today on track', () => {
    const d = days('✓');
    d.push(summary({ final: false, success: true }));
    expect(computeStreak(d).todayOnTrack).toBe(true);
  });
});

describe('xp', () => {
  it('rewards good days, capped urges and time saved', () => {
    const d = summary({ urgesResisted: 15, totalUsed: 40 });
    expect(xpForDay(d, 80)).toEqual({
      goodDays: XP.goodDay,
      urges: XP.urgesPerDayCap * XP.urgeResisted,
      timeSaved: 4 * XP.per10MinSaved,
      unlockCosts: 0,
    });
  });

  it('does not award time saved during the baseline or for unfinished days', () => {
    expect(xpForDay(summary({ baseline: true, totalUsed: 0 }), 80).timeSaved).toBe(0);
    expect(xpForDay(summary({ final: false, totalUsed: 0 }), 80).timeSaved).toBe(0);
  });

  it('charges escalating costs for medium unlocks and never goes negative', () => {
    expect([0, 1, 2].map(mediumUnlockCost)).toEqual([10, 20, 30]);
    const streak = computeStreak([]);
    const { total, breakdown } = totalXp(
      [summary({ success: false, mediumUnlocks: 3 })],
      null,
      streak,
      0,
    );
    expect(breakdown.unlockCosts).toBe(60);
    expect(total).toBe(0);
  });
});

describe('companion', () => {
  it('maps level to stage and accessories', () => {
    expect([1, 3, 6, 10].map(stageForLevel)).toEqual([0, 1, 2, 3]);
    expect(accessoriesForLevel(1)).toEqual([]);
    expect(accessoriesForLevel(5)).toEqual(['sprout', 'scarf']);
  });

  it('recovers health after two good days and never hits zero', () => {
    const bad = days('✗✗✗✗✗✗');
    expect(healthFromHistory(bad, [])).toBe(10);
    expect(healthFromHistory(days('✗✓✓'), [])).toBeGreaterThan(70);
  });

  it('does not punish frozen days', () => {
    expect(healthFromHistory(days('✓✗'), ['d1'])).toBe(85);
  });

  it('plants one per good day in the window', () => {
    expect(gardenPlants(days('✓✗✓✓'))).toBe(3);
  });
});

describe('buildDaySummaries', () => {
  const base = {
    groups: [group],
    presses: [],
    unlocks: [],
    gaps: [],
    baselineStartedAt: at(0),
    baselineDays: 1,
    now: at(2),
  };

  it('creates one summary per day with usage, baseline and finality', () => {
    const events = [
      {
        activityName: 'limit.g1',
        eventType: 'eventDidReachThreshold',
        eventName: 'usage:20',
        timestamp: at(0),
      },
      {
        activityName: 'limit.g1',
        eventType: 'eventDidReachThreshold',
        eventName: 'limit',
        timestamp: at(1),
      },
    ];
    const s = buildDaySummaries({ ...base, events });
    expect(s.map((d) => [d.day, d.baseline, d.final, d.totalUsed, d.success])).toEqual([
      [dayKey(at(0)), true, true, 20, true],
      [dayKey(at(1)), false, true, 30, false],
      [dayKey(at(2)), false, false, 0, true],
    ]);
    expect(baselineMinutes(s)).toBe(20);
  });

  it('fails days with an emergency pass or a user-caused enforcement gap', () => {
    const s = buildDaySummaries({
      ...base,
      events: [],
      unlocks: [{ groupId: 'g1', mode: 'hard', kind: 'hard-pass', timestamp: at(0) }],
      gaps: [
        { from: at(1, 9), to: at(1, 10), reason: 'stoppedByUser' },
        { from: at(2, 9), to: at(2, 10), reason: 'killedBySystem' },
      ],
    });
    expect(s.map((d) => d.success)).toEqual([false, false, true]);
  });
});

describe('challenges', () => {
  it('rotates weekly and measures progress inside the week', () => {
    const start = weekStart(at(3));
    expect(new Date(start).getDay()).toBe(1);
    expect(CHALLENGES).toContain(challengeForWeek(start));
    const status = evaluateWeek(
      [
        summary({ start, urgesResisted: 4 }),
        summary({ start: start + 86_400_000, urgesResisted: 4 }),
      ],
      start,
      null,
    );
    expect(status.progress).toBeLessThanOrEqual(status.def.target);
  });
});

describe('computeProgress', () => {
  it('derives a consistent snapshot', () => {
    const p = computeProgress({
      groups: [group],
      events: [],
      presses: [
        { id: 1, button: 'primary', activityName: 'limit.g1', timestamp: at(1), handled: false },
      ],
      unlocks: [],
      gaps: [],
      baselineStartedAt: at(0),
      now: at(3),
    });
    expect(p.streak.current).toBe(3);
    expect(p.xp).toBeGreaterThan(0);
    expect(p.level.level).toBeGreaterThanOrEqual(1);
    expect(p.achievements).toContain('first-good-day');
    expect(p.plants).toBe(3);
  });
});
