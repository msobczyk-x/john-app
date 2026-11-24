import ExpoScreenTime, { isScreenTimeError, type ShieldConfig } from 'expo-screen-time';

import {
  insertMonitorEvents,
  insertShieldInteractions,
  type StoredInteraction,
  upsertEnforcementGaps,
} from '@/data/events';
import {
  buildLimitConfig,
  buildScheduleConfig,
  limitActivityName,
  parseActivityName,
  scheduleActivityName,
  validateGroups,
  type GroupValidationError,
} from '@/domain/groups/activities';
import type { AppGroup, FrictionMode } from '@/domain/groups/types';

const SHIELD_BUTTON: Record<FrictionMode, string> = {
  soft: 'Breathe & unlock',
  medium: 'Unlock with intention',
  hard: 'Locked for today',
};

function shieldFor(group: AppGroup, companionName: string): ShieldConfig {
  return {
    title: { text: `${companionName} is guarding ${group.name}`, color: '#1E1D4A' },
    subtitle: {
      text: 'You set this limit for a reason. Closing now counts as a win.',
      color: '#6B6A8F',
    },
    icon: 'leaf.fill',
    backgroundColor: '#F7F6FF',
    backgroundBlurStyle: 'systemUltraThinMaterial',
    primaryButton: { text: "I'll skip it", color: '#FFFFFF', backgroundColor: '#5E5CE6' },
    secondaryButton: { text: SHIELD_BUTTON[group.friction], color: '#5E5CE6' },
  };
}

export type SyncResult =
  { ok: true } | { ok: false; validation: GroupValidationError[] } | { ok: false; error: string };

/**
 * Make the native monitoring match the groups: one daily-limit activity per
 * enabled group plus one per schedule, each with its own shield styling.
 */
export async function syncMonitoring(
  groups: AppGroup[],
  opts: { baseline: boolean; companionName: string },
): Promise<SyncResult> {
  const validation = validateGroups(groups);
  if (validation.length) return { ok: false, validation };

  try {
    const wanted = new Set<string>();
    for (const group of groups.filter((g) => g.enabled)) {
      const actions = {
        primaryAction: 'close' as const,
        secondaryAction:
          group.friction === 'hard' ? ('defer' as const) : ({ type: 'openApp' } as const),
      };
      const shield = shieldFor(group, opts.companionName);

      const limitName = limitActivityName(group.id);
      wanted.add(limitName);
      ExpoScreenTime.setShieldConfigForActivity(limitName, shield);
      ExpoScreenTime.setShieldActionsForActivity(limitName, actions);
      await ExpoScreenTime.startMonitoring(buildLimitConfig(group, { baseline: opts.baseline }));

      for (const schedule of group.schedules) {
        const name = scheduleActivityName(group.id, schedule.id);
        wanted.add(name);
        ExpoScreenTime.setShieldConfigForActivity(name, shield);
        ExpoScreenTime.setShieldActionsForActivity(name, actions);
        await ExpoScreenTime.startMonitoring(buildScheduleConfig(group, schedule));
      }
    }

    const running = await ExpoScreenTime.getMonitoredActivities();
    await Promise.all(
      running
        .filter((name) => parseActivityName(name) && !wanted.has(name))
        .map((name) => ExpoScreenTime.stopMonitoring(name)),
    );
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: isScreenTimeError(error) ? `${error.code}: ${error.message}` : String(error),
    };
  }
}

/**
 * Pull everything the native side recorded while the app was closed into
 * SQLite. Returns the shield presses that are new since the last import.
 */
export async function importNativeEvents(): Promise<StoredInteraction[]> {
  const events = await ExpoScreenTime.getMonitorEvents();
  insertMonitorEvents(events);
  if (events.length) await ExpoScreenTime.clearMonitorEvents();
  // Android only: the user can stop the engine; iOS blocking is enforced by the OS.
  if (ExpoScreenTime.getCapabilities().blocking === 'friction') {
    upsertEnforcementGaps(await ExpoScreenTime.getEnforcementGaps());
  }
  return insertShieldInteractions(ExpoScreenTime.drainShieldInteractions());
}
