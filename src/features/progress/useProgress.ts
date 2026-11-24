import { useMemo } from 'react';

import {
  enforcementGapsSince,
  interactionsSince,
  monitorEventsSince,
  unlocksSince,
} from '@/data/events';
import { computeProgress, type Progress } from '@/domain/gamification/progress';
import { startOfDay } from '@/domain/time';
import { useAppStore } from '@/stores/app-store';
import { useRuntimeStore } from '@/stores/runtime-store';

/** The full gamification snapshot, recomputed after every native import. */
export function useProgress(): Progress {
  const groups = useAppStore((s) => s.groups);
  const baselineStartedAt = useAppStore((s) => s.baselineStartedAt);
  const now = useRuntimeStore((s) => s.now);
  const unlockVersion = useRuntimeStore((s) => s.unlockVersion);

  return useMemo(() => {
    void unlockVersion;
    const started = baselineStartedAt ?? now;
    const since = startOfDay(started);
    return computeProgress({
      groups,
      events: monitorEventsSince(since),
      presses: interactionsSince(since),
      unlocks: unlocksSince(since),
      gaps: enforcementGapsSince(since),
      baselineStartedAt: started,
      now,
    });
  }, [groups, baselineStartedAt, now, unlockVersion]);
}
