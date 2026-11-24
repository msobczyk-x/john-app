import type { EnforcementGap, MonitorEvent, ShieldInteraction } from 'expo-screen-time';

import type { ShieldPress } from '@/domain/friction/requests';
import type { GapRecord, UnlockRecord } from '@/domain/gamification/summary';
import type { FrictionMode } from '@/domain/groups/types';
import type { StoredMonitorEvent } from '@/domain/usage/usage';

import { db } from './db';

export function insertMonitorEvents(events: MonitorEvent[]): number {
  if (events.length === 0) return 0;
  let inserted = 0;
  db().withTransactionSync(() => {
    for (const e of events) {
      inserted += db().runSync(
        'INSERT OR IGNORE INTO monitor_events (id, activity_name, event_type, event_name, ts) VALUES (?, ?, ?, ?, ?)',
        e.id,
        e.activityName,
        e.eventType,
        e.eventName ?? null,
        e.timestamp,
      ).changes;
    }
  });
  return inserted;
}

export function monitorEventsSince(since: number): StoredMonitorEvent[] {
  return db().getAllSync<StoredMonitorEvent>(
    `SELECT activity_name AS activityName, event_type AS eventType, event_name AS eventName, ts AS timestamp
     FROM monitor_events WHERE ts >= ? ORDER BY ts`,
    since,
  );
}

export type StoredInteraction = ShieldPress;

export function insertShieldInteractions(interactions: ShieldInteraction[]): StoredInteraction[] {
  const added: StoredInteraction[] = [];
  db().withTransactionSync(() => {
    for (const i of interactions) {
      const res = db().runSync(
        `INSERT OR IGNORE INTO shield_interactions (button, target_handle, target_type, activity_name, ts)
         VALUES (?, ?, ?, ?, ?)`,
        i.button,
        i.target?.handle ?? null,
        i.target?.type ?? null,
        i.activityName,
        i.timestamp,
      );
      if (res.changes > 0) {
        added.push({
          id: res.lastInsertRowId,
          button: i.button,
          activityName: i.activityName,
          timestamp: i.timestamp,
          handled: false,
        });
      }
    }
  });
  return added;
}

export function interactionsSince(since: number): StoredInteraction[] {
  return db()
    .getAllSync<Omit<StoredInteraction, 'handled'> & { handled: number }>(
      `SELECT id, button, activity_name AS activityName, ts AS timestamp, handled
       FROM shield_interactions WHERE ts >= ? ORDER BY ts`,
      since,
    )
    .map((r) => ({ ...r, handled: r.handled === 1 }));
}

export function markInteractionHandled(id: number) {
  db().runSync('UPDATE shield_interactions SET handled = 1 WHERE id = ?', id);
}

export type UnlockKind = 'unlock' | 'hard-pass';

export function recordUnlock(entry: {
  groupId: string;
  mode: FrictionMode;
  kind: UnlockKind;
  intention?: string;
  timestamp: number;
}) {
  db().runSync(
    'INSERT INTO unlocks (group_id, mode, kind, intention, ts) VALUES (?, ?, ?, ?, ?)',
    entry.groupId,
    entry.mode,
    entry.kind,
    entry.intention ?? null,
    entry.timestamp,
  );
}

export function countUnlocks(filter: {
  groupId?: string;
  mode?: FrictionMode;
  kind: UnlockKind;
  since: number;
}): number {
  const where = ['kind = ?', 'ts >= ?'];
  const params: (string | number)[] = [filter.kind, filter.since];
  if (filter.groupId) {
    where.push('group_id = ?');
    params.push(filter.groupId);
  }
  if (filter.mode) {
    where.push('mode = ?');
    params.push(filter.mode);
  }
  const row = db().getFirstSync<{ n: number }>(
    `SELECT COUNT(*) AS n FROM unlocks WHERE ${where.join(' AND ')}`,
    params,
  );
  return row?.n ?? 0;
}

export function unlocksSince(since: number): UnlockRecord[] {
  return db().getAllSync<UnlockRecord>(
    'SELECT group_id AS groupId, mode, kind, ts AS timestamp FROM unlocks WHERE ts >= ? ORDER BY ts',
    since,
  );
}

/** Upsert by start time: an open gap (to = null) gets its end once it closes. */
export function upsertEnforcementGaps(gaps: EnforcementGap[]) {
  if (gaps.length === 0) return;
  db().withTransactionSync(() => {
    for (const g of gaps) {
      db().runSync(
        'INSERT OR REPLACE INTO enforcement_gaps (from_ts, to_ts, reason) VALUES (?, ?, ?)',
        g.from,
        g.to,
        g.reason,
      );
    }
  });
}

export function enforcementGapsSince(since: number): GapRecord[] {
  return db().getAllSync<GapRecord>(
    'SELECT from_ts AS "from", to_ts AS "to", reason FROM enforcement_gaps WHERE to_ts IS NULL OR to_ts >= ?',
    since,
  );
}
