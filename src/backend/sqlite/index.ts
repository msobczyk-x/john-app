import type { Backend } from '../types';
import { db } from './db';

type PressRow = {
  id: number;
  button: 'primary' | 'secondary';
  activityName: string | null;
  timestamp: number;
  handled: number;
};

/** Local-only backend: one SQLite file on the device. */
export function createSqliteBackend(): Backend {
  return {
    monitorEvents: {
      async insert(events) {
        let inserted = 0;
        await db().withTransactionAsync(async () => {
          for (const e of events) {
            const res = await db().runAsync(
              'INSERT OR IGNORE INTO monitor_events (id, activity_name, event_type, event_name, ts) VALUES (?, ?, ?, ?, ?)',
              e.id,
              e.activityName,
              e.eventType,
              e.eventName ?? null,
              e.timestamp,
            );
            inserted += res.changes;
          }
        });
        return inserted;
      },
      list: ({ since }) =>
        db().getAllAsync(
          `SELECT activity_name AS activityName, event_type AS eventType, event_name AS eventName, ts AS timestamp
           FROM monitor_events WHERE ts >= ? ORDER BY ts`,
          since,
        ),
    },

    shieldPresses: {
      async insert(presses) {
        const added: Awaited<ReturnType<Backend['shieldPresses']['insert']>> = [];
        await db().withTransactionAsync(async () => {
          for (const p of presses) {
            const res = await db().runAsync(
              `INSERT OR IGNORE INTO shield_interactions (button, target_handle, target_type, activity_name, ts)
               VALUES (?, ?, ?, ?, ?)`,
              p.button,
              p.target?.handle ?? null,
              p.target?.type ?? null,
              p.activityName,
              p.timestamp,
            );
            if (res.changes > 0) {
              added.push({
                id: res.lastInsertRowId,
                button: p.button,
                activityName: p.activityName,
                timestamp: p.timestamp,
                handled: false,
              });
            }
          }
        });
        return added;
      },
      async list({ since }) {
        const rows = await db().getAllAsync<PressRow>(
          `SELECT id, button, activity_name AS activityName, ts AS timestamp, handled
           FROM shield_interactions WHERE ts >= ? ORDER BY ts`,
          since,
        );
        return rows.map((r) => ({ ...r, handled: r.handled === 1 }));
      },
      async markHandled(id) {
        await db().runAsync('UPDATE shield_interactions SET handled = 1 WHERE id = ?', id);
      },
    },

    unlocks: {
      async insert(u) {
        await db().runAsync(
          'INSERT INTO unlocks (group_id, mode, kind, intention, ts) VALUES (?, ?, ?, ?, ?)',
          u.groupId,
          u.mode,
          u.kind,
          u.intention ?? null,
          u.timestamp,
        );
      },
      list: ({ since }) =>
        db().getAllAsync(
          'SELECT group_id AS groupId, mode, kind, ts AS timestamp FROM unlocks WHERE ts >= ? ORDER BY ts',
          since,
        ),
    },

    enforcementGaps: {
      async upsert(gaps) {
        if (gaps.length === 0) return;
        await db().withTransactionAsync(async () => {
          for (const g of gaps) {
            await db().runAsync(
              'INSERT OR REPLACE INTO enforcement_gaps (from_ts, to_ts, reason) VALUES (?, ?, ?)',
              g.from,
              g.to,
              g.reason,
            );
          }
        });
      },
      list: ({ since }) =>
        db().getAllAsync(
          'SELECT from_ts AS "from", to_ts AS "to", reason FROM enforcement_gaps WHERE to_ts IS NULL OR to_ts >= ?',
          since,
        ),
    },

    purchases: {
      async insert(p) {
        await db().runAsync(
          'INSERT INTO purchases (item_id, currency, price, ts) VALUES (?, ?, ?, ?)',
          p.itemId,
          p.currency,
          p.price,
          p.timestamp,
        );
      },
      list: () =>
        db().getAllAsync(
          'SELECT item_id AS itemId, currency, price, ts AS timestamp FROM purchases ORDER BY ts',
        ),
    },

    appSessions: {
      async insert(session) {
        await db().runAsync(
          'INSERT OR REPLACE INTO app_sessions (start_ts, end_ts) VALUES (?, ?)',
          session.start,
          session.end,
        );
      },
      list: ({ since }) =>
        db().getAllAsync(
          'SELECT start_ts AS start, end_ts AS "end" FROM app_sessions WHERE end_ts >= ? ORDER BY start_ts',
          since,
        ),
    },

    async reset() {
      await db().execAsync(
        'DELETE FROM monitor_events; DELETE FROM shield_interactions; DELETE FROM unlocks; DELETE FROM enforcement_gaps; DELETE FROM purchases; DELETE FROM app_sessions;',
      );
    },
  };
}
