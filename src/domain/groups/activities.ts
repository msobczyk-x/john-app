import type { DeviceActivityEventThreshold, MonitoringConfiguration } from 'expo-screen-time';

import { intervalMinutes } from '../time';
import type { AppGroup, GroupSchedule } from './types';

/** Native limit: 20 activities, minus one the library keeps for itself. */
export const MAX_ACTIVITIES = 19;
export const MIN_SCHEDULE_MINUTES = 15;
/** Usage is sampled with a threshold event every N minutes of use. */
export const USAGE_STEP_MIN = 10;
/** While measuring the baseline there is no limit yet, so sample up to this much use. */
export const BASELINE_CEILING_MIN = 240;

export const LIMIT_EVENT = 'limit';
const USAGE_EVENT_PREFIX = 'usage:';

export type ActivityRef =
  { kind: 'limit'; groupId: string } | { kind: 'schedule'; groupId: string; scheduleId: string };

export function limitActivityName(groupId: string): string {
  return `limit.${groupId}`;
}

export function scheduleActivityName(groupId: string, scheduleId: string): string {
  return `sched.${groupId}.${scheduleId}`;
}

export function parseActivityName(name: string | null | undefined): ActivityRef | null {
  if (!name) return null;
  const parts = name.split('.');
  if (parts[0] === 'limit' && parts.length === 2) return { kind: 'limit', groupId: parts[1] };
  if (parts[0] === 'sched' && parts.length === 3) {
    return { kind: 'schedule', groupId: parts[1], scheduleId: parts[2] };
  }
  return null;
}

export function usageEventName(minutes: number): string {
  return `${USAGE_EVENT_PREFIX}${minutes}`;
}

/** Minutes of use an event name stands for, or null when it is not a usage sample. */
export function parseUsageEvent(eventName: string | undefined): number | null {
  if (!eventName?.startsWith(USAGE_EVENT_PREFIX)) return null;
  const n = Number(eventName.slice(USAGE_EVENT_PREFIX.length));
  return Number.isFinite(n) ? n : null;
}

export function activityCount(groups: AppGroup[]): number {
  return groups.filter((g) => g.enabled).reduce((sum, g) => sum + 1 + g.schedules.length, 0);
}

export type GroupValidationError =
  | { code: 'TOO_MANY_ACTIVITIES'; used: number; max: number }
  | { code: 'SCHEDULE_TOO_SHORT'; groupId: string; scheduleId: string }
  | { code: 'INVALID_LIMIT'; groupId: string };

export function validateGroups(groups: AppGroup[]): GroupValidationError[] {
  const errors: GroupValidationError[] = [];
  const used = activityCount(groups);
  if (used > MAX_ACTIVITIES)
    errors.push({ code: 'TOO_MANY_ACTIVITIES', used, max: MAX_ACTIVITIES });
  for (const g of groups) {
    if (!Number.isInteger(g.dailyLimitMin) || g.dailyLimitMin < 1 || g.dailyLimitMin > 24 * 60) {
      errors.push({ code: 'INVALID_LIMIT', groupId: g.id });
    }
    for (const s of g.schedules) {
      if (intervalMinutes(s.start, s.end) < MIN_SCHEDULE_MINUTES) {
        errors.push({ code: 'SCHEDULE_TOO_SHORT', groupId: g.id, scheduleId: s.id });
      }
    }
  }
  return errors;
}

/**
 * Daily activity for a group: usage samples every USAGE_STEP_MIN minutes (the
 * only usage signal JS ever gets) plus, outside the baseline week, the limit
 * event that shields the group.
 */
export function buildLimitConfig(
  group: AppGroup,
  { baseline }: { baseline: boolean },
): MonitoringConfiguration {
  const ceiling = baseline ? BASELINE_CEILING_MIN : group.dailyLimitMin;
  const events: DeviceActivityEventThreshold[] = [];
  for (let m = USAGE_STEP_MIN; m < ceiling; m += USAGE_STEP_MIN) {
    events.push({
      eventName: usageEventName(m),
      selectionId: group.selectionId,
      threshold: m * 60,
    });
  }
  if (baseline) {
    events.push({
      eventName: usageEventName(ceiling),
      selectionId: group.selectionId,
      threshold: ceiling * 60,
    });
  } else {
    events.push({
      eventName: LIMIT_EVENT,
      selectionId: group.selectionId,
      threshold: group.dailyLimitMin * 60,
      blockOnThreshold: true,
    });
  }
  return {
    activityName: limitActivityName(group.id),
    schedule: {
      intervalStart: { hour: 0, minute: 0 },
      intervalEnd: { hour: 23, minute: 59 },
      repeats: true,
    },
    events,
  };
}

export function buildScheduleConfig(
  group: AppGroup,
  schedule: GroupSchedule,
): MonitoringConfiguration {
  return {
    activityName: scheduleActivityName(group.id, schedule.id),
    schedule: { intervalStart: schedule.start, intervalEnd: schedule.end, repeats: true },
    selectionId: group.selectionId,
    weekdays: schedule.weekdays,
  };
}
