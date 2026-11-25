import { backend } from '@/backend';
import { invalidateHistory, queryClient } from '@/backend/queries';
import {
  LIMIT_EVENT,
  limitActivityName,
  USAGE_STEP_MIN,
  usageEventName,
} from '@/domain/groups/activities';
import type { AppGroup } from '@/domain/groups/types';
import { DAY_MS, startOfDay } from '@/domain/time';
import { BASELINE_DAYS } from '@/domain/usage/usage';
import { useAppStore } from '@/stores/app-store';
import { useRuntimeStore } from '@/stores/runtime-store';

/** Minutes used per day, oldest first: a heavy baseline week, then a good run. */
const DEMO_USAGE = [50, 60, 40, 70, 30, 50, 60, 20, 10, 20, 10, 20];
const DEMO_URGES = [0, 0, 1, 0, 2, 0, 1, 3, 4, 2, 3, 5];

/**
 * Dev only: write 12 days of history for the first group so the gamified
 * screens can be checked without waiting two weeks.
 */
export async function seedDemoHistory(now = Date.now()) {
  const { groups } = useAppStore.getState();
  const group: AppGroup | undefined = groups[0];
  if (!group) throw new Error('Choose distracting apps first');

  const firstDay = startOfDay(now) - DEMO_USAGE.length * DAY_MS;
  for (const [i, minutes] of DEMO_USAGE.entries()) {
    const day = firstDay + i * DAY_MS + 10 * 60 * 60 * 1000;
    const events = [];
    const baseline = i < BASELINE_DAYS;
    for (let m = USAGE_STEP_MIN; m <= minutes; m += USAGE_STEP_MIN) {
      // The baseline config only samples usage; the limit event exists after it.
      const reachedLimit = !baseline && m >= group.dailyLimitMin;
      events.push({
        id: `demo2-${i}-${m}`,
        activityName: limitActivityName(group.id),
        eventType: 'eventDidReachThreshold' as const,
        eventName: reachedLimit ? LIMIT_EVENT : usageEventName(m),
        timestamp: day + m * 60 * 1000,
      });
      if (reachedLimit) break;
    }
    await backend().monitorEvents.insert(events);
    await backend().shieldPresses.insert(
      Array.from({ length: DEMO_URGES[i] }, (_, k) => ({
        button: 'primary' as const,
        timestamp: day + (k + 1) * 37 * 60 * 1000,
        target: null,
        activityName: limitActivityName(group.id),
      })),
    );
  }

  useAppStore.setState({ baselineStartedAt: firstDay + 60 * 1000 });
  useRuntimeStore.getState().tick();
  await invalidateHistory();
}

/** Dev only: wipe history and return to onboarding. */
export async function resetApp() {
  await backend().reset();
  useAppStore.getState().reset();
  await queryClient.invalidateQueries();
}
