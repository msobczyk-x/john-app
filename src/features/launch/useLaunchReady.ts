import { useState } from 'react';

import { usePurchasesQuery, useHistoryQuery } from '@/backend/queries';
import { startOfDay } from '@/domain/time';
import { useProgressStart } from '@/features/progress/useProgress';
import { useAppStore } from '@/stores/app-store';
import { useRuntimeStore } from '@/stores/runtime-store';

/**
 * Whether the stored data Home is computed from has loaded. Before then the
 * queries answer with empty history, which reads as days of no screen time and
 * paints a streak and balance John never had. Stays true once reached: later
 * key changes (onboarding finishing, midnight) must not unmount the app.
 */
export function useLaunchReady(): boolean {
  const onboardingDone = useAppStore((s) => s.onboardingDone);
  const now = useRuntimeStore((s) => s.now);
  const progress = useHistoryQuery(startOfDay(useProgressStart())).ready;
  const today = useHistoryQuery(startOfDay(now)).ready;
  const purchases = usePurchasesQuery().ready;
  const ready = !onboardingDone || (progress && today && purchases);
  const [loaded, setLoaded] = useState(ready);
  if (ready && !loaded) setLoaded(true);
  return loaded || ready;
}
