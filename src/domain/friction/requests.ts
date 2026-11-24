import { parseActivityName } from '../groups/activities';

export type ShieldPress = {
  id: number;
  button: 'primary' | 'secondary';
  activityName: string | null;
  timestamp: number;
  handled: boolean;
};

export const UNLOCK_REQUEST_MAX_AGE_MS = 10 * 60 * 1000;

/** The latest unhandled "unlock" press (secondary shield button) that belongs to one of our groups. */
export function pendingUnlockRequest(
  presses: ShieldPress[],
  now: number,
): { pressId: number; groupId: string } | null {
  for (let i = presses.length - 1; i >= 0; i--) {
    const p = presses[i];
    if (p.handled || p.button !== 'secondary' || now - p.timestamp > UNLOCK_REQUEST_MAX_AGE_MS) {
      continue;
    }
    const ref = parseActivityName(p.activityName);
    if (ref) return { pressId: p.id, groupId: ref.groupId };
  }
  return null;
}

/** Primary shield presses ("I'll skip it") on a day: the user closed the app instead. */
export function urgesResisted(presses: ShieldPress[], from: number, to: number): number {
  return presses.filter((p) => p.button === 'primary' && p.timestamp >= from && p.timestamp < to)
    .length;
}
