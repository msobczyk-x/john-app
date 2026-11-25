import { weekStart } from '../gamification/challenges';
import { weeklyReflection } from '../gamification/reflection';
import type { DaySummary } from '../gamification/summary';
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
