import {
  activityCount,
  buildLimitConfig,
  buildScheduleConfig,
  LIMIT_EVENT,
  MAX_ACTIVITIES,
  parseActivityName,
  parseUsageEvent,
  validateGroups,
} from '../groups/activities';
import type { AppGroup } from '../groups/types';

const group = (over: Partial<AppGroup> = {}): AppGroup => ({
  id: 'g1',
  name: 'Social',
  emoji: '💬',
  selectionId: 'sel-g1',
  dailyLimitMin: 30,
  schedules: [],
  friction: 'soft',
  enabled: true,
  createdAt: 0,
  ...over,
});

describe('activity names', () => {
  it('round-trips limit and schedule names', () => {
    expect(parseActivityName('limit.g1')).toEqual({ kind: 'limit', groupId: 'g1' });
    expect(parseActivityName('sched.g1.s2')).toEqual({
      kind: 'schedule',
      groupId: 'g1',
      scheduleId: 's2',
    });
  });

  it('rejects foreign names', () => {
    expect(parseActivityName('spike-limit')).toBeNull();
    expect(parseActivityName(null)).toBeNull();
  });

  it('parses usage event names', () => {
    expect(parseUsageEvent('usage:20')).toBe(20);
    expect(parseUsageEvent(LIMIT_EVENT)).toBeNull();
  });
});

describe('buildLimitConfig', () => {
  it('samples usage every 10 min and blocks at the limit', () => {
    const cfg = buildLimitConfig(group({ dailyLimitMin: 30 }), { baseline: false });
    expect(cfg.activityName).toBe('limit.g1');
    expect(cfg.events?.map((e) => e.eventName)).toEqual(['usage:10', 'usage:20', LIMIT_EVENT]);
    const limit = cfg.events?.at(-1);
    expect(limit?.threshold).toBe(30 * 60);
    expect(limit?.blockOnThreshold).toBe(true);
  });

  it('does not block during the baseline week', () => {
    const cfg = buildLimitConfig(group(), { baseline: true });
    expect(cfg.events?.some((e) => e.blockOnThreshold)).toBe(false);
    expect(cfg.events?.at(-1)?.eventName).toBe('usage:240');
  });

  it('handles limits that are not a multiple of the step', () => {
    const cfg = buildLimitConfig(group({ dailyLimitMin: 25 }), { baseline: false });
    expect(cfg.events?.map((e) => e.eventName)).toEqual(['usage:10', 'usage:20', LIMIT_EVENT]);
  });
});

describe('buildScheduleConfig', () => {
  it('blocks the selection for the interval', () => {
    const cfg = buildScheduleConfig(group(), {
      id: 's1',
      label: 'Bedtime',
      start: { hour: 23, minute: 0 },
      end: { hour: 7, minute: 0 },
    });
    expect(cfg).toMatchObject({ activityName: 'sched.g1.s1', selectionId: 'sel-g1' });
  });
});

describe('validateGroups', () => {
  it('counts one activity per group plus one per schedule, skipping disabled groups', () => {
    const s = { id: 's', label: 'x', start: { hour: 9, minute: 0 }, end: { hour: 17, minute: 0 } };
    expect(activityCount([group({ schedules: [s] }), group({ id: 'g2', enabled: false })])).toBe(2);
  });

  it('flags too many activities', () => {
    const groups = Array.from({ length: MAX_ACTIVITIES + 1 }, (_, i) => group({ id: `g${i}` }));
    expect(validateGroups(groups)).toContainEqual(
      expect.objectContaining({ code: 'TOO_MANY_ACTIVITIES' }),
    );
  });

  it('flags schedules shorter than 15 minutes, including across midnight', () => {
    const errors = validateGroups([
      group({
        schedules: [
          { id: 'short', label: 'x', start: { hour: 9, minute: 0 }, end: { hour: 9, minute: 10 } },
          { id: 'night', label: 'y', start: { hour: 23, minute: 50 }, end: { hour: 0, minute: 2 } },
          { id: 'ok', label: 'z', start: { hour: 23, minute: 0 }, end: { hour: 7, minute: 0 } },
        ],
      }),
    ]);
    expect(errors.map((e) => ('scheduleId' in e ? e.scheduleId : e.code))).toEqual([
      'short',
      'night',
    ]);
  });

  it('flags invalid limits', () => {
    expect(validateGroups([group({ dailyLimitMin: 0 })])).toEqual([
      { code: 'INVALID_LIMIT', groupId: 'g1' },
    ]);
  });
});
