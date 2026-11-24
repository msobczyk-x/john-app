import ExpoScreenTime, { isScreenTimeError, type ShieldConfig } from 'expo-screen-time';

import { backend } from '@/backend';
import type { ShieldPress } from '@/domain/friction/requests';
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
    title: { text: `${companionName} is guarding ${group.name}`, color: '#1F1B16' },
    subtitle: {
      text: 'You set this limit for a reason. Closing now counts as a win.',
      color: '#5E554A',
    },
    icon: 'leaf.fill',
    backgroundColor: '#F7F4EE',
    backgroundBlurStyle: 'systemUltraThinMaterial',
    primaryButton: { text: "I'll skip it", color: '#FFFFFF', backgroundColor: '#3F6B3A' },
    secondaryButton: { text: SHIELD_BUTTON[group.friction], color: '#3F6B3A' },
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
export async function importNativeEvents(): Promise<ShieldPress[]> {
  const b = backend();
  const events = await ExpoScreenTime.getMonitorEvents();
  await b.monitorEvents.insert(events);
  if (events.length) await ExpoScreenTime.clearMonitorEvents();
  // Android only: the user can stop the engine; iOS blocking is enforced by the OS.
  if (ExpoScreenTime.getCapabilities().blocking === 'friction') {
    // `otherProfiles` gaps mean only the optional accessibility detector was off while the main
    // profile stayed enforced. Turning an opt-in feature off must not cost the user their streak.
    const gaps = await ExpoScreenTime.getEnforcementGaps();
    await b.enforcementGaps.upsert(gaps.filter((g) => g.scope !== 'otherProfiles'));
  }
  return b.shieldPresses.insert(ExpoScreenTime.drainShieldInteractions());
}
