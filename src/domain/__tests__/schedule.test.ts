import {
  activityCount,
  buildScheduleConfig,
  MAX_ACTIVITIES,
  validateGroups,
} from '../groups/activities';
import type { AppGroup } from '../groups/types';
import {
  activityAt,
  activityChanges,
  blockAt,
  DEFAULT_DAY,
  type LifeBlock,
  validateDay,
  withDaySchedules,
} from '../life/schedule';

const list: AppGroup = {
  id: 'd',
  name: 'Distractions',
  emoji: '',
  selectionId: 'sel-d',
  dailyLimitMin: 60,
  schedules: [],
  friction: 'soft',
  enabled: true,
  createdAt: 0,
};

/** 2026-11-23 is a Monday. */
const at = (day: number, hour: number, minute = 0) => new Date(2026, 10, day, hour, minute);

describe("John's day", () => {
  it('follows the default day on a weekday', () => {
    expect(activityAt(DEFAULT_DAY, at(23, 8))).toBe('coffee');
    expect(activityAt(DEFAULT_DAY, at(23, 9))).toBe('working');
    expect(activityAt(DEFAULT_DAY, at(23, 16, 59))).toBe('working');
    expect(activityAt(DEFAULT_DAY, at(23, 17))).toBe('reading');
    expect(activityAt(DEFAULT_DAY, at(23, 21, 30))).toBe('idle');
    expect(activityAt(DEFAULT_DAY, at(23, 23))).toBe('sleeping');
    expect(activityAt(DEFAULT_DAY, at(24, 3))).toBe('sleeping');
  });

  it('shows John gardening during a gardening hobby block', () => {
    const plan = DEFAULT_DAY.map((b) =>
      b.kind === 'hobby' ? { ...b, hobby: 'gardening' as const } : b,
    );
    expect(activityAt(plan, at(23, 17))).toBe('gardening');
  });

  it('skips weekday-only blocks at the weekend', () => {
    // 2026-11-28 is a Saturday.
    expect(activityAt(DEFAULT_DAY, at(28, 11))).toBe('idle');
  });

  it('keeps an overnight block running past midnight and past Saturday', () => {
    const lateSaturday: LifeBlock[] = [
      {
        id: 's',
        kind: 'sleep',
        start: { hour: 23, minute: 0 },
        end: { hour: 6, minute: 0 },
        weekdays: [7],
        blocksDistractions: true,
      },
    ];
    expect(blockAt(lateSaturday, at(28, 23, 30))?.id).toBe('s');
    expect(blockAt(lateSaturday, at(29, 5, 59))?.id).toBe('s'); // Sunday morning
    expect(blockAt(lateSaturday, at(29, 6))).toBeNull();
    expect(blockAt(lateSaturday, at(23, 2))).toBeNull(); // Monday: started on no Sunday
  });
});

describe('validateDay', () => {
  it('accepts the default day', () => {
    expect(validateDay(DEFAULT_DAY)).toEqual([]);
  });

  it('flags overlaps, including across midnight', () => {
    const blocks: LifeBlock[] = [
      ...DEFAULT_DAY,
      {
        id: 'late',
        kind: 'hobby',
        start: { hour: 20, minute: 0 },
        end: { hour: 23, minute: 0 },
        blocksDistractions: false,
      },
    ];
    const codes = validateDay(blocks).map((e) => e.code === 'BLOCKS_OVERLAP' && e.blockIds);
    expect(codes).toEqual([
      ['hobby', 'late'],
      ['sleep', 'late'],
    ]);
  });

  it('flags short blocks and empty weekday lists', () => {
    const blocks: LifeBlock[] = [
      {
        id: 'b',
        kind: 'break',
        start: { hour: 12, minute: 0 },
        end: { hour: 12, minute: 10 },
        weekdays: [],
        blocksDistractions: true,
      },
    ];
    expect(validateDay(blocks).map((e) => e.code)).toEqual(['NO_WEEKDAYS', 'BLOCK_TOO_SHORT']);
  });
});

describe('day blocks → monitoring', () => {
  it('adds one schedule per blocking block', () => {
    const group = withDaySchedules(list, DEFAULT_DAY);
    expect(group.schedules.map((s) => s.id)).toEqual(['work', 'sleep']);
    expect(activityCount([group])).toBe(3);
    expect(validateGroups([group])).toEqual([]);
  });

  it('builds an overnight weekday-aware interval', () => {
    const group = withDaySchedules(list, DEFAULT_DAY);
    const [work, sleep] = group.schedules;
    expect(buildScheduleConfig(group, work)).toMatchObject({
      activityName: 'sched.d.work',
      schedule: { intervalStart: { hour: 9, minute: 0 }, intervalEnd: { hour: 17, minute: 0 } },
      weekdays: [2, 3, 4, 5, 6],
      selectionId: 'sel-d',
    });
    expect(buildScheduleConfig(group, sleep)).toMatchObject({
      schedule: { intervalStart: { hour: 22, minute: 0 }, intervalEnd: { hour: 7, minute: 0 } },
      weekdays: undefined,
    });
  });

  it('stays within the activity budget', () => {
    const many: LifeBlock[] = Array.from({ length: MAX_ACTIVITIES }, (_, i) => ({
      id: `b${i}`,
      kind: 'break',
      start: { hour: i, minute: 0 },
      end: { hour: i, minute: 30 },
      blocksDistractions: true,
    }));
    const errors = validateGroups([withDaySchedules(list, many)]);
    expect(errors).toEqual([{ code: 'TOO_MANY_ACTIVITIES', used: 20, max: MAX_ACTIVITIES }]);
  });
});

describe('activityChanges', () => {
  it('lists block boundaries in the window, starting now', () => {
    const now = at(23, 16).getTime();
    const changes = activityChanges(DEFAULT_DAY, now, 24).map((t) =>
      new Date(t).toTimeString().slice(0, 5),
    );
    expect(changes).toEqual(['16:00', '17:00', '21:00', '22:00', '07:00', '09:00']);
  });
});
