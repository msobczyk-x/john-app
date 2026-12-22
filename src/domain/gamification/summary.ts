import type { ShieldPress } from '../friction/requests';
import type { AppGroup, FrictionMode } from '../groups/types';
import { type BlockKind, type LifeBlock, occurrenceAt } from '../life/schedule';
import { DAY_MS, dayKey, startOfDay } from '../time';
import { type StoredMonitorEvent, usedMinutes } from '../usage/usage';

export type UnlockRecord = {
  groupId: string;
  mode: FrictionMode;
  kind: 'unlock' | 'hard-pass';
  timestamp: number;
};

export type GapRecord = {
  from: number;
  to: number | null;
  reason: string;
};

/** Gap reasons the user caused (switching limits off), as opposed to the OS killing the engine. */
const USER_GAP_REASONS = new Set(['stoppedByUser', 'permissionRevoked', 'authorizationRevoked']);

export type GroupDay = { groupId: string; used: number; limit: number; reached: boolean };

export type DaySummary = {
  day: string;
  start: number;
  /** False for today: the day can still change. */
  final: boolean;
  baseline: boolean;
  groups: GroupDay[];
  totalUsed: number;
  urgesResisted: number;
  unlocks: number;
  /** Unlocks and emergency passes per block kind, on the day the block started. */
  unlocksByBlock: Partial<Record<BlockKind, number>>;
  mediumUnlocks: number;
  hardPasses: number;
  brokeEnforcement: boolean;
  /** John was on vacation: nothing is blocked, and the day neither counts nor breaks a streak. */
  vacation: boolean;
  /** Every limit kept, no emergency pass, limits never switched off. */
  success: boolean;
};

export type HistoryInput = {
  groups: AppGroup[];
  events: StoredMonitorEvent[];
  presses: ShieldPress[];
  unlocks: UnlockRecord[];
  gaps: GapRecord[];
  baselineStartedAt: number;
  baselineDays: number;
  now: number;
  /** Day keys (YYYY-MM-DD) the user took off. */
  vacationDays?: string[];
  /** John's day plan, to tell which block an unlock fell in. */
  day?: LifeBlock[];
};

/**
 * Unlocks per block kind, keyed by the day the block started on, so an unlock
 * at 02:00 counts against the night that began the evening before.
 */
function unlocksByBlockDay(
  unlocks: UnlockRecord[],
  plan: LifeBlock[],
): Map<string, Partial<Record<BlockKind, number>>> {
  const byDay = new Map<string, Partial<Record<BlockKind, number>>>();
  for (const u of unlocks) {
    const occurrence = occurrenceAt(plan, new Date(u.timestamp));
    if (!occurrence) continue;
    const key = dayKey(occurrence.startedAt);
    const tally = byDay.get(key) ?? {};
    tally[occurrence.block.kind] = (tally[occurrence.block.kind] ?? 0) + 1;
    byDay.set(key, tally);
  }
  return byDay;
}

/** A finished, ordinary day: not today, not settling in, not a day off. */
export const countedDay = (d: DaySummary) => d.final && !d.baseline && !d.vacation;

/** Every free-time limit held. */
export const limitKept = (d: DaySummary) =>
  d.groups.length > 0 && d.groups.every((g) => !g.reached);

function inDay(ts: number, start: number) {
  return ts >= start && ts < start + DAY_MS;
}

/** One summary per calendar day from the start of the baseline up to today. */
export function buildDaySummaries(input: HistoryInput): DaySummary[] {
  const { groups, events, presses, unlocks, gaps, baselineStartedAt, baselineDays, now } = input;
  const vacation = new Set(input.vacationDays ?? []);
  const unlocksByBlock = unlocksByBlockDay(unlocks, input.day ?? []);
  const enabled = groups.filter((g) => g.enabled);
  const firstDay = startOfDay(baselineStartedAt);
  const today = startOfDay(now);
  const summaries: DaySummary[] = [];

  // Step by calendar date rather than DAY_MS so DST changes do not skip or repeat a day.
  for (let i = 0, start = firstDay; start <= today; i++) {
    const day = dayKey(start);
    const groupDays = enabled.map((g) => {
      const used = usedMinutes(events, g, day);
      return { groupId: g.id, used, limit: g.dailyLimitMin, reached: used >= g.dailyLimitMin };
    });
    const dayUnlocks = unlocks.filter((u) => inDay(u.timestamp, start));
    const hardPasses = dayUnlocks.filter((u) => u.kind === 'hard-pass').length;
    const brokeEnforcement = gaps.some(
      (g) => USER_GAP_REASONS.has(g.reason) && g.from < start + DAY_MS && (g.to ?? now) > start,
    );
    summaries.push({
      day,
      start,
      final: start < today,
      baseline: i < baselineDays,
      groups: groupDays,
      totalUsed: groupDays.reduce((sum, g) => sum + g.used, 0),
      urgesResisted: presses.filter((p) => p.button === 'primary' && inDay(p.timestamp, start))
        .length,
      unlocks: dayUnlocks.filter((u) => u.kind === 'unlock').length,
      unlocksByBlock: unlocksByBlock.get(day) ?? {},
      mediumUnlocks: dayUnlocks.filter((u) => u.kind === 'unlock' && u.mode === 'medium').length,
      hardPasses,
      brokeEnforcement,
      vacation: vacation.has(day),
      success:
        !vacation.has(day) &&
        groupDays.length > 0 &&
        groupDays.every((g) => !g.reached) &&
        hardPasses === 0 &&
        !brokeEnforcement,
    });
    const next = new Date(start);
    next.setDate(next.getDate() + 1);
    start = next.getTime();
  }
  return summaries;
}

/** Average minutes per day over the finished baseline days, or null before any exist. */
export function baselineMinutes(summaries: DaySummary[]): number | null {
  const days = summaries.filter((s) => s.baseline && s.final);
  if (days.length === 0) return null;
  return Math.round(days.reduce((sum, s) => sum + s.totalUsed, 0) / days.length);
}
