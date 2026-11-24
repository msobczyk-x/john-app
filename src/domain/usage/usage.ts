import { LIMIT_EVENT, limitActivityName, parseUsageEvent } from '../groups/activities';
import type { AppGroup } from '../groups/types';
import { dayKey } from '../time';

export type StoredMonitorEvent = {
  activityName: string;
  eventType: string;
  eventName?: string | null;
  timestamp: number;
};

/**
 * Estimated minutes of use for a group on a day: the highest usage sample
 * reached. Real use lies between this and the next sample, so it is a floor.
 */
export function usedMinutes(events: StoredMonitorEvent[], group: AppGroup, day: string): number {
  const activity = limitActivityName(group.id);
  let used = 0;
  for (const e of events) {
    if (e.activityName !== activity || e.eventType !== 'eventDidReachThreshold') continue;
    if (dayKey(e.timestamp) !== day) continue;
    if (e.eventName === LIMIT_EVENT) used = Math.max(used, group.dailyLimitMin);
    const m = parseUsageEvent(e.eventName ?? undefined);
    if (m !== null) used = Math.max(used, m);
  }
  return used;
}

export function limitReached(events: StoredMonitorEvent[], group: AppGroup, day: string): boolean {
  return usedMinutes(events, group, day) >= group.dailyLimitMin;
}

/** Share of today's budget used, clamped to 0…1. */
export function budgetProgress(used: number, limit: number): number {
  if (limit <= 0) return 1;
  return Math.min(1, Math.max(0, used / limit));
}

/** Mean of the days that have data; null until the first full day exists. */
export function baselineAverage(dailyMinutes: number[]): number | null {
  if (dailyMinutes.length === 0) return null;
  return Math.round(dailyMinutes.reduce((a, b) => a + b, 0) / dailyMinutes.length);
}

export const BASELINE_DAYS = 7;

export function baselineDaysLeft(startedAt: number | null, now: number): number {
  if (startedAt === null) return BASELINE_DAYS;
  const elapsed = Math.floor((now - startedAt) / (24 * 60 * 60 * 1000));
  return Math.max(0, BASELINE_DAYS - elapsed);
}
