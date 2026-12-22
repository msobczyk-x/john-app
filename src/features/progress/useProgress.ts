import { useMemo } from 'react';

import { useHistory } from '@/backend/queries';
import { computeProgress, type Progress } from '@/domain/gamification/progress';
import { startOfDay } from '@/domain/time';
import { useAppStore } from '@/stores/app-store';
import { useRuntimeStore } from '@/stores/runtime-store';

/** When progress history starts: the day the settling-in week began, else today. */
export function useProgressStart(): number {
  const baselineStartedAt = useAppStore((s) => s.baselineStartedAt);
  const now = useRuntimeStore((s) => s.now);
  return baselineStartedAt ?? now;
}

/** The full gamification snapshot, recomputed whenever history is invalidated. */
export function useProgress(): Progress {
  const groups = useAppStore((s) => s.groups);
  const vacationDays = useAppStore((s) => s.vacationDays);
  const day = useAppStore((s) => s.day);
  const now = useRuntimeStore((s) => s.now);
  const started = useProgressStart();
  const history = useHistory(startOfDay(started));

  return useMemo(
    () =>
      computeProgress({ groups, ...history, baselineStartedAt: started, now, vacationDays, day }),
    [groups, history, started, now, vacationDays, day],
  );
}
