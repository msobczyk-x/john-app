import { computeStreak } from '../gamification/streaks';
import { buildDaySummaries, type DaySummary } from '../gamification/summary';
import type { AppGroup } from '../groups/types';
import { dailyPay } from '../life/economy';
import { DEFAULT_DAY } from '../life/schedule';
import { endVacation, onVacation, vacationDayKeys, vacationEnds } from '../life/vacation';
import { DAY_MS } from '../time';

const noon = (day: number) => new Date(2026, 10, day, 12).getTime(); // November 2026

describe('vacation days', () => {
  it('lists days off from today and ends without rewriting the past', () => {
    const keys = vacationDayKeys(noon(29), 3);
    expect(keys).toEqual(['2026-11-29', '2026-11-30', '2026-12-01']);
    expect(onVacation(keys, noon(30))).toBe(true);
    expect(vacationEnds(keys, noon(29))).toBe('2026-12-01');
    expect(endVacation(keys, noon(30))).toEqual(['2026-11-29']);
    expect(onVacation(keys, noon(28))).toBe(false);
  });
});

describe('a vacation in history', () => {
  const group: AppGroup = {
    id: 'g',
    name: 'Distractions',
    emoji: '',
    selectionId: 's',
    dailyLimitMin: 60,
    schedules: [],
    friction: 'soft',
    enabled: true,
    createdAt: 0,
  };
  const summaries: DaySummary[] = buildDaySummaries({
    groups: [group],
    events: [],
    presses: [],
    unlocks: [],
    gaps: [],
    baselineStartedAt: noon(2),
    baselineDays: 0,
    now: noon(2) + 6 * DAY_MS,
    vacationDays: ['2026-11-04', '2026-11-05'],
  });

  it('pauses the streak instead of breaking it', () => {
    const streak = computeStreak(summaries);
    expect(summaries.map((s) => s.vacation)).toEqual([
      false,
      false,
      true,
      true,
      false,
      false,
      false,
    ]);
    expect(streak.current).toBe(4);
    expect(streak.afterDay['2026-11-05']).toBe(2);
  });

  it('pays nothing on days off', () => {
    const pay = dailyPay({
      summaries,
      streakAfterDay: computeStreak(summaries).afterDay,
      rankByDay: {},
      baseline: null,
      goal: null,
      day: DEFAULT_DAY,
      now: noon(8),
    });
    expect(pay.filter((p) => p.money === 0 && p.lifePoints === 0).map((p) => p.day)).toEqual([
      '2026-11-04',
      '2026-11-05',
    ]);
  });
});
