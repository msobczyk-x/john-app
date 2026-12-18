import type { DaySummary } from '../gamification/summary';
import {
  formatReport,
  medianAppMinutes,
  validationReport,
  weeklyReclaimedSeries,
} from '../life/metrics';

const start = (i: number) => new Date(2026, 10, 2 + i).getTime();

function summary(i: number, over: Partial<DaySummary> = {}): DaySummary {
  return {
    day: `2026-11-${String(2 + i).padStart(2, '0')}`,
    start: start(i),
    final: true,
    baseline: false,
    groups: [],
    totalUsed: 60,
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

describe('weeklyReclaimedSeries', () => {
  it('sums full weeks after the baseline and skips vacation days', () => {
    const days = [
      summary(0, { baseline: true }),
      ...Array.from({ length: 14 }, (_, i) => summary(i + 1, { totalUsed: i < 7 ? 80 : 40 })),
      summary(15, { vacation: true, totalUsed: 0 }),
      summary(16),
    ];
    expect(weeklyReclaimedSeries(days, 100)).toEqual([140, 420]);
    expect(weeklyReclaimedSeries(days, null)).toEqual([]);
  });
});

describe('medianAppMinutes', () => {
  it('counts quiet days as zero', () => {
    const days = ['2026-11-02', '2026-11-03', '2026-11-04'];
    const s = (i: number, minutes: number) => ({
      start: start(i) + 3600_000,
      end: start(i) + 3600_000 + minutes * 60_000,
    });
    expect(medianAppMinutes([s(0, 2), s(0, 1), s(1, 5)], days)).toBe(3);
    expect(medianAppMinutes([s(0, 2)], days)).toBe(0);
  });
});

describe('validationReport', () => {
  it('builds the shareable report', () => {
    const days = [summary(0, { baseline: true, totalUsed: 100 }), summary(1, { unlocks: 2 })];
    const r = validationReport({
      summaries: days,
      baseline: 100,
      rolling: 60,
      sessions: [],
      restrictions: { active: true, blockingBlocks: 2, freeTimeLimitMin: 30 },
      bestStreak: 1,
      startedAt: start(0),
      now: start(2) + 1000,
    });
    expect(r).toMatchObject({
      daysSinceStart: 2,
      improvementPct: 40,
      unlocksLast7Days: 2,
      restrictionsActive: true,
    });
    const text = formatReport(r);
    expect(text).toContain('100 → 60 min a day (40% better)');
    expect(JSON.parse(text.slice(text.indexOf('{')))).toEqual(r);
  });
});
