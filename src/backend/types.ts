import type { EnforcementGap, MonitorEvent, ShieldInteraction } from 'expo-screen-time';

import type { ShieldPress } from '@/domain/friction/requests';
import type { GapRecord, UnlockRecord } from '@/domain/gamification/summary';
import type { FrictionMode } from '@/domain/groups/types';
import type { Purchase } from '@/domain/life/shop';
import type { StoredMonitorEvent } from '@/domain/usage/usage';

/**
 * Storage contract for everything the app records. All calls are async and
 * table-shaped so a remote implementation (e.g. Supabase, with the same
 * tables behind row-level security) can replace SQLite without touching
 * screens: they only talk to this interface through React Query.
 */
export type Backend = {
  monitorEvents: MonitorEventsRepository;
  shieldPresses: ShieldPressesRepository;
  unlocks: UnlocksRepository;
  enforcementGaps: EnforcementGapsRepository;
  purchases: PurchasesRepository;
  appSessions: AppSessionsRepository;
  /** Delete every row the current user owns. */
  reset(): Promise<void>;
};

export type Since = { since: number };

export type MonitorEventsRepository = {
  /** Idempotent: events carry a unique id, duplicates are ignored. Returns rows inserted. */
  insert(events: MonitorEvent[]): Promise<number>;
  list(query: Since): Promise<StoredMonitorEvent[]>;
};

export type ShieldPressesRepository = {
  /** Idempotent on (timestamp, button, target). Returns only the newly stored presses. */
  insert(presses: ShieldInteraction[]): Promise<ShieldPress[]>;
  list(query: Since): Promise<ShieldPress[]>;
  markHandled(id: number): Promise<void>;
};

export type UnlockKind = 'unlock' | 'hard-pass';

export type NewUnlock = {
  groupId: string;
  mode: FrictionMode;
  kind: UnlockKind;
  intention?: string;
  timestamp: number;
};

export type UnlocksRepository = {
  insert(unlock: NewUnlock): Promise<void>;
  list(query: Since): Promise<UnlockRecord[]>;
};

export type EnforcementGapsRepository = {
  /** Upsert by start time: an open gap gets its end once it closes. */
  upsert(gaps: EnforcementGap[]): Promise<void>;
  list(query: Since): Promise<GapRecord[]>;
};

/** Append-only: what John bought. Nothing is ever taken away. */
export type PurchasesRepository = {
  insert(purchase: Purchase): Promise<void>;
  list(): Promise<Purchase[]>;
};

/** Time spent in this app, foreground to background. Lower is better. */
export type AppSession = { start: number; end: number };

export type AppSessionsRepository = {
  insert(session: AppSession): Promise<void>;
  list(query: Since): Promise<AppSession[]>;
};
