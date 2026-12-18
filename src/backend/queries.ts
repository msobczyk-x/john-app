import { QueryClient, useQuery } from '@tanstack/react-query';

import type { ShieldPress } from '@/domain/friction/requests';
import type { GapRecord, UnlockRecord } from '@/domain/gamification/summary';
import type { Purchase } from '@/domain/life/shop';
import type { StoredMonitorEvent } from '@/domain/usage/usage';

import { backend } from './index';

export const queryClient = new QueryClient({
  defaultOptions: {
    // Local data only changes when we invalidate it, so never refetch on a timer.
    queries: { staleTime: Infinity, gcTime: 5 * 60 * 1000, retry: 1 },
  },
});

export const keys = {
  history: (since: number) => ['history', since] as const,
  all: ['history'] as const,
  purchases: ['purchases'] as const,
};

export type History = {
  events: StoredMonitorEvent[];
  presses: ShieldPress[];
  unlocks: UnlockRecord[];
  gaps: GapRecord[];
};

export const EMPTY_HISTORY: History = { events: [], presses: [], unlocks: [], gaps: [] };

export async function fetchHistory(since: number): Promise<History> {
  const b = backend();
  const [events, presses, unlocks, gaps] = await Promise.all([
    b.monitorEvents.list({ since }),
    b.shieldPresses.list({ since }),
    b.unlocks.list({ since }),
    b.enforcementGaps.list({ since }),
  ]);
  return { events, presses, unlocks, gaps };
}

/** Everything recorded since `since`, plus whether the first load has finished. */
export function useHistoryQuery(since: number): { history: History; ready: boolean } {
  const { data, isFetched } = useQuery({
    queryKey: keys.history(since),
    queryFn: () => fetchHistory(since),
    placeholderData: (previous) => previous,
  });
  return { history: data ?? EMPTY_HISTORY, ready: isFetched };
}

/** Everything recorded since `since`; empty until the first load finishes. */
export function useHistory(since: number): History {
  return useHistoryQuery(since).history;
}

/** Call after anything writes history so every screen re-reads it. */
export function invalidateHistory() {
  return queryClient.invalidateQueries({ queryKey: keys.all });
}

const NO_PURCHASES: Purchase[] = [];

/** Everything John owns, oldest first, plus whether the first load has finished. */
export function usePurchasesQuery(): { purchases: Purchase[]; ready: boolean } {
  const { data, isFetched } = useQuery({
    queryKey: keys.purchases,
    queryFn: () => backend().purchases.list(),
  });
  return { purchases: data ?? NO_PURCHASES, ready: isFetched };
}

/** Everything John owns, oldest first; empty until the first load finishes. */
export function usePurchases(): Purchase[] {
  return usePurchasesQuery().purchases;
}

export async function recordPurchase(purchase: Purchase) {
  await backend().purchases.insert(purchase);
  await queryClient.invalidateQueries({ queryKey: keys.purchases });
}
