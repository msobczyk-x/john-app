import { RECAP_MOMENTS, weekRecap, weeklyReflection } from '../gamification/reflection';
import type { DaySummary } from '../gamification/summary';
import type { LifeEvent } from '../life/story/types';
import { wishForWeek, type WishStatus } from '../life/story/wishes';
import { weekStart } from '../life/weeks';
import { DAY_MS } from '../time';

const monday = weekStart(new Date(2026, 10, 18).getTime()); // Mon 16 Nov 2026

function day(offset: number, over: Partial<DaySummary> = {}): DaySummary {
  const start = new Date(monday);
  start.setDate(start.getDate() + offset);
  return {
    day: `d${offset}`,
    start: start.getTime(),
    final: true,
    baseline: false,
    groups: [],
    totalUsed: 30,
    urgesResisted: 1,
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

describe('weeklyReflection', () => {
  it('summarises the last finished week once a new week has begun', () => {
    const summaries = [
      ...Array.from({ length: 7 }, (_, i) => day(i, { totalUsed: 20 + i * 5, success: i !== 3 })),
      day(7, { final: false }),
    ];
    const r = weeklyReflection(summaries, 50, monday + 7 * DAY_MS + 3600_000)!;
    expect(r).toMatchObject({
      weekStart: monday,
      partial: false,
      daysTracked: 7,
      minutesUsed: 245,
      avgPerDay: 35,
      vsBaselinePct: -30,
      goodDays: 6,
      urgesResisted: 7,
      bestDay: { start: summaries[0].start, minutes: 20 },
      // 30 + 25 + 20 + 15 + 10 + 5 + 0 minutes under the 50-minute baseline.
      minutesReclaimed: 105,
      days: ['d0', 'd1', 'd2', 'd3', 'd4', 'd5', 'd6'],
    });
  });

  it('falls back to the current week so far', () => {
    const r = weeklyReflection(
      [day(0), day(1, { final: false })],
      null,
      monday + DAY_MS + 3600_000,
    )!;
    expect(r.partial).toBe(true);
    expect(r.daysTracked).toBe(2);
    expect(r.vsBaselinePct).toBeNull();
  });

  it('returns null without history', () => {
    expect(weeklyReflection([], null, monday)).toBeNull();
  });
});

describe('weekRecap', () => {
  const week = ['2026-11-16', '2026-11-17', '2026-11-18', '2026-11-19', '2026-11-20'];
  const moment = (day: string, key: string): LifeEvent => ({
    id: `moment:${day}:${key}`,
    day,
    kind: 'moment',
    key,
    activity: 'idle',
    text: `${key} on ${day}`,
  });

  it('keeps the rarest moments, one a day, oldest first', () => {
    const events: LifeEvent[] = [
      moment('2026-11-09', 'milestone'), // last week
      moment('2026-11-16', 'everyday'),
      moment('2026-11-16', 'work'),
      moment('2026-11-17', 'reading'),
      moment('2026-11-17', 'milestone'),
      moment('2026-11-18', 'gentle'),
      moment('2026-11-19', 'weekend'),
      moment('2026-11-20', 'vacation'),
    ];
    const recap = weekRecap(events, week, null);
    expect(recap.moments).toHaveLength(RECAP_MOMENTS);
    expect(recap.moments.map((m) => `${m.day} ${m.key}`)).toEqual([
      '2026-11-16 work',
      '2026-11-17 milestone',
      '2026-11-20 vacation',
    ]);
  });

  it('never fills the recap with ordinary days', () => {
    const recap = weekRecap(
      [moment('2026-11-16', 'everyday'), moment('2026-11-17', 'gentle')],
      week,
      null,
    );
    expect(recap.moments).toEqual([]);
  });

  it("brings the week's promotions and new hobby levels, and the wish", () => {
    const wish: WishStatus = {
      wish: wishForWeek(monday),
      weekStart: monday,
      target: 4,
      progress: 2,
      done: false,
    };
    const events: LifeEvent[] = [
      { id: 'p', day: '2026-11-18', kind: 'promotion', rank: 'senior' },
      { id: 'm', day: '2026-11-19', kind: 'mastery', hobby: 'guitar', level: 3 },
      { id: 'old', day: '2026-11-10', kind: 'promotion', rank: 'associate' },
    ];
    expect(weekRecap(events, week, wish)).toMatchObject({
      promotions: ['senior'],
      masteries: [{ hobby: 'guitar', level: 3 }],
      wish: { done: false, progress: 2, target: 4 },
    });
  });
});
