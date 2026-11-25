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
import type { AppGroup } from '@/domain/groups/types';
import type { LifeBlock } from '@/domain/life/schedule';
import { blockShield, limitShield, type ShieldCopy } from '@/domain/life/shield';

const INK = '#1F1B16';
const MUTED = '#5E554A';
const ACCENT = '#3F6B3A';

function toShieldConfig(copy: ShieldCopy): ShieldConfig {
  return {
    title: { text: copy.title, color: INK },
    subtitle: { text: copy.subtitle, color: MUTED },
    // Patched extension: not an SF Symbol name, so it loads this file from the App Group.
    icon: copy.image,
    backgroundColor: '#F7F4EE',
    backgroundBlurStyle: 'systemUltraThinMaterial',
    primaryButton: { text: copy.primary, color: '#FFFFFF', backgroundColor: ACCENT },
    secondaryButton: { text: copy.secondary, color: ACCENT },
  };
}

function shieldFor(group: AppGroup, scheduleId: string | null, day: LifeBlock[]): ShieldConfig {
  const block = scheduleId ? day.find((b) => b.id === scheduleId) : undefined;
  return toShieldConfig(
    block ? blockShield(block, group.friction) : limitShield(day, group.friction),
  );
}

export type SyncResult =
  { ok: true } | { ok: false; validation: GroupValidationError[] } | { ok: false; error: string };

/**
 * Make the native monitoring match the groups: one daily-limit activity per
 * enabled group plus one per schedule, each with a shield showing what John
 * is doing in that block.
 */
export async function syncMonitoring(
  groups: AppGroup[],
  opts: { baseline: boolean; day: LifeBlock[] },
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
      const limitName = limitActivityName(group.id);
      wanted.add(limitName);
      ExpoScreenTime.setShieldConfigForActivity(limitName, shieldFor(group, null, opts.day));
      ExpoScreenTime.setShieldActionsForActivity(limitName, actions);
      await ExpoScreenTime.startMonitoring(buildLimitConfig(group, { baseline: opts.baseline }));

      // The settling-in week only measures: day blocks start shielding after it.
      for (const schedule of opts.baseline ? [] : group.schedules) {
        const name = scheduleActivityName(group.id, schedule.id);
        wanted.add(name);
        ExpoScreenTime.setShieldConfigForActivity(name, shieldFor(group, schedule.id, opts.day));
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
