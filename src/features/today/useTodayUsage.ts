import { useMemo } from 'react';

import { monitorEventsSince } from '@/data/events';
import type { AppGroup } from '@/domain/groups/types';
import { dayKey, startOfDay } from '@/domain/time';
import { budgetProgress, usedMinutes } from '@/domain/usage/usage';
import { useRuntimeStore } from '@/stores/runtime-store';

export type GroupUsage = { group: AppGroup; used: number; progress: number; reached: boolean };

/** Today's estimated usage per enabled group, re-read after every native import. */
export function useTodayUsage(groups: AppGroup[]): GroupUsage[] {
  const now = useRuntimeStore((s) => s.now);
  return useMemo(() => {
    const events = monitorEventsSince(startOfDay(now));
    const today = dayKey(now);
    return groups
      .filter((g) => g.enabled)
      .map((group) => {
        const used = usedMinutes(events, group, today);
        return {
          group,
          used,
          progress: budgetProgress(used, group.dailyLimitMin),
          reached: used >= group.dailyLimitMin,
        };
      });
  }, [groups, now]);
}
