import { MIN_SCHEDULE_MINUTES } from '../groups/activities';
import type { AppGroup, GroupSchedule } from '../groups/types';
import { type ClockTime, intervalMinutes } from '../time';

export type BlockKind = 'morning' | 'work' | 'hobby' | 'sleep' | 'break';
export type Hobby = 'guitar' | 'reading' | 'training' | 'painting' | 'gardening';
export const HOBBIES: readonly Hobby[] = ['reading', 'guitar', 'training', 'painting', 'gardening'];

/** What John is doing; each has its own sprite frames and shield copy. */
export type JohnActivity = 'coffee' | 'working' | Hobby | 'sleeping' | 'idle' | 'vacation';

export type LifeBlock = {
  id: string;
  kind: BlockKind;
  start: ClockTime;
  end: ClockTime;
  /** 1 = Sunday … 7 = Saturday, the day the block starts on. Omitted = every day. */
  weekdays?: number[];
  /** Shield the distraction list for the whole block. */
  blocksDistractions: boolean;
  /** Only for hobby blocks: what John practices. */
  hobby?: Hobby;
};

export const WEEKDAYS = [2, 3, 4, 5, 6];

export const DEFAULT_DAY: LifeBlock[] = [
  {
    id: 'morning',
    kind: 'morning',
    start: { hour: 7, minute: 0 },
    end: { hour: 9, minute: 0 },
    blocksDistractions: false,
  },
  {
    id: 'work',
    kind: 'work',
    start: { hour: 9, minute: 0 },
    end: { hour: 17, minute: 0 },
    weekdays: WEEKDAYS,
    blocksDistractions: true,
  },
  {
    id: 'hobby',
    kind: 'hobby',
    start: { hour: 17, minute: 0 },
    end: { hour: 21, minute: 0 },
    blocksDistractions: false,
    hobby: 'reading',
  },
  {
    id: 'sleep',
    kind: 'sleep',
    start: { hour: 22, minute: 0 },
    end: { hour: 7, minute: 0 },
    blocksDistractions: true,
  },
];

const DAY_MIN = 24 * 60;
const WEEK_MIN = 7 * DAY_MIN;

function toMinutes(t: ClockTime): number {
  return t.hour * 60 + t.minute;
}

function activeOn(block: LifeBlock, weekday: number): boolean {
  return !block.weekdays || block.weekdays.includes(weekday);
}

/** Minutes since Sunday 00:00 for a local date. */
function weekMinute(date: Date): number {
  return date.getDay() * DAY_MIN + date.getHours() * 60 + date.getMinutes();
}

/** Each occurrence of a block in the week as [start, end) minutes since Sunday 00:00. */
function occurrences(block: LifeBlock): [number, number][] {
  const len = intervalMinutes(block.start, block.end);
  const result: [number, number][] = [];
  for (let weekday = 1; weekday <= 7; weekday++) {
    if (!activeOn(block, weekday)) continue;
    const start = (weekday - 1) * DAY_MIN + toMinutes(block.start);
    result.push([start, start + len]);
  }
  return result;
}

function covers([start, end]: [number, number], minute: number): boolean {
  // An occurrence that runs past Saturday midnight continues on Sunday.
  return (
    (minute >= start && minute < end) || (minute + WEEK_MIN >= start && minute + WEEK_MIN < end)
  );
}

/**
 * The block running at `date` and when this occurrence of it started, if any.
 * An overnight block belongs to the day it started.
 */
export function occurrenceAt(
  blocks: LifeBlock[],
  date: Date,
): { block: LifeBlock; startedAt: number } | null {
  const minute = weekMinute(date);
  for (const block of blocks) {
    const o = occurrences(block).find((occ) => covers(occ, minute));
    if (!o) continue;
    const since = (minute - o[0] + WEEK_MIN) % WEEK_MIN;
    const startedAt = new Date(date);
    startedAt.setSeconds(0, 0);
    startedAt.setMinutes(startedAt.getMinutes() - since);
    return { block, startedAt: startedAt.getTime() };
  }
  return null;
}

/** The block running at `date`, if any. An overnight block belongs to the day it started. */
export function blockAt(blocks: LifeBlock[], date: Date): LifeBlock | null {
  return occurrenceAt(blocks, date)?.block ?? null;
}

export type BlockHoursOptions = {
  /** Only hobby blocks for this hobby. */
  hobby?: Hobby;
  /** Count nothing after this (e.g. now, for today). */
  until?: number;
  /** Count nothing before this (e.g. when John moved in). */
  since?: number;
};

/**
 * Hours of `kind` blocks on the calendar day `start` (local midnight), by the
 * blocks that start that day, counting only time in [since, until).
 */
export function blockHours(
  blocks: LifeBlock[],
  kind: BlockKind,
  start: number,
  { hobby, until, since = -Infinity }: BlockHoursOptions = {},
): number {
  const weekday = new Date(start).getDay() + 1;
  let minutes = 0;
  for (const b of blocks) {
    if (b.kind !== kind || !activeOn(b, weekday)) continue;
    if (hobby && b.hobby !== hobby) continue;
    const from = new Date(start);
    from.setHours(b.start.hour, b.start.minute, 0, 0);
    const blockStart = from.getTime();
    const blockEnd = blockStart + intervalMinutes(b.start, b.end) * 60000;
    const counted = Math.min(blockEnd, until ?? blockEnd) - Math.max(blockStart, since);
    minutes += Math.max(0, counted) / 60000;
  }
  return minutes / 60;
}

export function activityFor(block: LifeBlock | null): JohnActivity {
  switch (block?.kind) {
    case 'morning':
      return 'coffee';
    case 'work':
      return 'working';
    case 'hobby':
      return block.hobby ?? 'reading';
    case 'sleep':
      return 'sleeping';
    default:
      return 'idle';
  }
}

export function activityAt(blocks: LifeBlock[], date: Date): JohnActivity {
  return activityFor(blockAt(blocks, date));
}

export type DayValidationError =
  | { code: 'BLOCK_TOO_SHORT'; blockId: string }
  | { code: 'BLOCKS_OVERLAP'; blockIds: [string, string] }
  | { code: 'NO_WEEKDAYS'; blockId: string };

export function validateDay(blocks: LifeBlock[]): DayValidationError[] {
  const errors: DayValidationError[] = [];
  for (const b of blocks) {
    if (b.weekdays && b.weekdays.length === 0) errors.push({ code: 'NO_WEEKDAYS', blockId: b.id });
    if (intervalMinutes(b.start, b.end) < MIN_SCHEDULE_MINUTES) {
      errors.push({ code: 'BLOCK_TOO_SHORT', blockId: b.id });
    }
  }
  const owner: (string | undefined)[] = new Array(WEEK_MIN);
  const reported = new Set<string>();
  for (const b of blocks) {
    for (const [start, end] of occurrences(b)) {
      for (let m = start; m < end; m++) {
        const slot = m % WEEK_MIN;
        const other = owner[slot];
        if (other && other !== b.id) {
          const key = [other, b.id].sort().join('|');
          if (!reported.has(key)) {
            reported.add(key);
            errors.push({ code: 'BLOCKS_OVERLAP', blockIds: [other, b.id] });
          }
        } else {
          owner[slot] = b.id;
        }
      }
    }
  }
  return errors;
}

export const BLOCK_LABEL: Record<BlockKind, string> = {
  morning: 'Morning',
  work: 'Work',
  hobby: 'Hobby',
  sleep: 'Sleep',
  break: 'Break',
};

/**
 * The distraction list plus one monitoring schedule per blocking day block,
 * so the existing activity builders and sync shield it during those blocks.
 */
export function withDaySchedules(list: AppGroup, blocks: LifeBlock[]): AppGroup {
  const fromDay: GroupSchedule[] = blocks
    .filter((b) => b.blocksDistractions)
    .map((b) => ({
      id: b.id,
      label: BLOCK_LABEL[b.kind],
      start: b.start,
      end: b.end,
      weekdays: b.weekdays,
    }));
  return { ...list, schedules: [...list.schedules, ...fromDay] };
}

/** The groups as monitored: the first one is the distraction list and follows the day. */
export function monitoredGroups(groups: AppGroup[], blocks: LifeBlock[]): AppGroup[] {
  return groups.map((g, i) => (i === 0 ? withDaySchedules(g, blocks) : g));
}

/**
 * Moments in [from, from + hours) where John's activity may change (block
 * starts and ends), starting with `from` itself: one widget timeline entry each.
 */
export function activityChanges(blocks: LifeBlock[], from: number, hours = 48): number[] {
  const until = from + hours * 3600_000;
  const times = new Set<number>([from]);
  const start = new Date(from);
  start.setHours(0, 0, 0, 0);
  for (let d = -1; d <= Math.ceil(hours / 24); d++) {
    for (const b of blocks) {
      for (const t of [b.start, b.end]) {
        const at = new Date(start);
        at.setDate(at.getDate() + d);
        at.setHours(t.hour, t.minute, 0, 0);
        const ms = at.getTime();
        if (ms > from && ms < until) times.add(ms);
      }
    }
  }
  return [...times].sort((a, b) => a - b);
}
