import type { ShieldPress } from '@/domain/friction/requests';
import type { GapRecord, UnlockRecord } from '@/domain/gamification/summary';
import type { Purchase } from '@/domain/life/shop';
import type { StoredMonitorEvent } from '@/domain/usage/usage';

import type { Backend } from './types';

/** In-memory backend with the same semantics as SQLite; used by tests and previews. */
export function createMemoryBackend(): Backend {
  let events = new Map<string, StoredMonitorEvent>();
  let presses: ShieldPress[] = [];
  let pressKeys = new Set<string>();
  let unlocks: UnlockRecord[] = [];
  let gaps = new Map<number, GapRecord>();
  let purchases: Purchase[] = [];
  let sessions: { start: number; end: number }[] = [];
  let nextId = 1;

  const byTime = <T extends { timestamp: number }>(a: T, b: T) => a.timestamp - b.timestamp;

  return {
    monitorEvents: {
      async insert(rows) {
        let inserted = 0;
        for (const e of rows) {
          if (events.has(e.id)) continue;
          events.set(e.id, {
            activityName: e.activityName,
            eventType: e.eventType,
            eventName: e.eventName ?? null,
            timestamp: e.timestamp,
          });
          inserted++;
        }
        return inserted;
      },
      list: async ({ since }) =>
        [...events.values()].filter((e) => e.timestamp >= since).sort(byTime),
    },
    shieldPresses: {
      async insert(rows) {
        const added: ShieldPress[] = [];
        for (const p of rows) {
          const key = `${p.timestamp}|${p.button}|${p.target?.handle ?? ''}`;
          if (pressKeys.has(key)) continue;
          pressKeys.add(key);
          const row = {
            id: nextId++,
            button: p.button,
            activityName: p.activityName,
            timestamp: p.timestamp,
            handled: false,
          };
          presses.push(row);
          added.push(row);
        }
        return added;
      },
      list: async ({ since }) =>
        presses
          .filter((p) => p.timestamp >= since)
          .sort(byTime)
          .map((p) => ({ ...p })),
      async markHandled(id) {
        presses = presses.map((p) => (p.id === id ? { ...p, handled: true } : p));
      },
    },
    unlocks: {
      async insert(u) {
        unlocks.push({ groupId: u.groupId, mode: u.mode, kind: u.kind, timestamp: u.timestamp });
      },
      list: async ({ since }) => unlocks.filter((u) => u.timestamp >= since).sort(byTime),
    },
    enforcementGaps: {
      async upsert(rows) {
        for (const g of rows) gaps.set(g.from, { from: g.from, to: g.to, reason: g.reason });
      },
      list: async ({ since }) => [...gaps.values()].filter((g) => g.to === null || g.to >= since),
    },
    purchases: {
      async insert(p) {
        purchases.push({ ...p });
      },
      list: async () => [...purchases].sort(byTime),
    },
    appSessions: {
      async insert(session) {
        sessions.push({ ...session });
      },
      list: async ({ since }) =>
        sessions.filter((x) => x.end >= since).sort((a, b) => a.start - b.start),
    },
    async reset() {
      sessions = [];
      purchases = [];
      events = new Map();
      presses = [];
      pressKeys = new Set();
      unlocks = [];
      gaps = new Map();
    },
  };
}
