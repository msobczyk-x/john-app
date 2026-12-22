import { computeProgress } from '../gamification/progress';
import { computeStreak, MAX_FREEZES } from '../gamification/streaks';
import { baselineMinutes, buildDaySummaries, type DaySummary } from '../gamification/summary';
import type { AppGroup } from '../groups/types';
import { DEFAULT_DAY } from '../life/schedule';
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
    unlocksByBlock: {},
    mediumUnlocks: 0,
    hardPasses: 0,
    brokeEnforcement: false,
    vacation: false,
    success: true,
    ...over,
  };
}

const days = (pattern: string) =>
  [...pattern].map((c, i) => summary({ day: `d${i}`, success: c === '✓', final: c !== '·' }));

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

  it('tallies unlocks by the block they fell in, on the day it started', () => {
    const unlock = (timestamp: number, kind: 'unlock' | 'hard-pass' = 'unlock') => ({
      groupId: 'g1',
      mode: 'soft' as const,
      kind,
      timestamp,
    });
    const s = buildDaySummaries({
      ...base,
      events: [],
      day: DEFAULT_DAY,
      // Monday: work at 10:00, a hobby-time unlock at 18:00, sleep at 23:00 and 03:00 the
      // next morning (Monday's night). 03:00 Monday itself belongs to Sunday's night.
      unlocks: [
        unlock(at(0, 3)),
        unlock(at(0, 10)),
        unlock(at(0, 18)),
        unlock(at(0, 23), 'hard-pass'),
        unlock(at(1, 3)),
      ],
    });
    expect(s[0].unlocksByBlock).toEqual({ work: 1, hobby: 1, sleep: 2 });
    expect(s[1].unlocksByBlock).toEqual({});
    // Without a plan nothing is attributed to a block.
    expect(buildDaySummaries({ ...base, events: [], unlocks: [unlock(at(0, 10))] })[0]).toEqual(
      expect.objectContaining({ unlocksByBlock: {} }),
    );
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
    // Achievements live on the life story now (see story.test.ts).
    expect(p).not.toHaveProperty('achievements');
  });
});
