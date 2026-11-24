import type { AppGroup } from '../groups/types';
import { dayKey } from '../time';
import {
  baselineAverage,
  baselineDaysLeft,
  budgetProgress,
  limitReached,
  type StoredMonitorEvent,
  usedMinutes,
} from '../usage/usage';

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

const at = (h: number, dayOffset = 0) => new Date(2026, 10, 24 + dayOffset, h).getTime();
const threshold = (
  eventName: string,
  ts: number,
  activityName = 'limit.g1',
): StoredMonitorEvent => ({
  activityName,
  eventType: 'eventDidReachThreshold',
  eventName,
  timestamp: ts,
});

describe('usedMinutes', () => {
  const today = dayKey(at(12));

  it('takes the highest sample reached today', () => {
    const events = [threshold('usage:10', at(9)), threshold('usage:20', at(11))];
    expect(usedMinutes(events, group, today)).toBe(20);
  });

  it('counts the limit event as the full limit', () => {
    const events = [threshold('usage:20', at(9)), threshold('limit', at(10))];
    expect(usedMinutes(events, group, today)).toBe(30);
    expect(limitReached(events, group, today)).toBe(true);
  });

  it('ignores other days, other groups and non-threshold events', () => {
    const events = [
      threshold('usage:20', at(9, -1)),
      threshold('usage:20', at(9), 'limit.other'),
      { ...threshold('usage:20', at(9)), eventType: 'intervalDidStart' },
    ];
    expect(usedMinutes(events, group, today)).toBe(0);
  });
});

describe('budgetProgress', () => {
  it('clamps between 0 and 1', () => {
    expect(budgetProgress(15, 30)).toBe(0.5);
    expect(budgetProgress(45, 30)).toBe(1);
    expect(budgetProgress(5, 0)).toBe(1);
  });
});

describe('baseline', () => {
  it('averages days with data', () => {
    expect(baselineAverage([])).toBeNull();
    expect(baselineAverage([30, 60, 45])).toBe(45);
  });

  it('counts down the baseline week', () => {
    const start = at(9);
    expect(baselineDaysLeft(null, start)).toBe(7);
    expect(baselineDaysLeft(start, at(9, 2))).toBe(5);
    expect(baselineDaysLeft(start, at(9, 10))).toBe(0);
  });
});
