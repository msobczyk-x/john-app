import { Directory, File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';

import { type JohnActivity } from '@/domain/life/schedule';
import { shieldImagePath } from '@/domain/life/shield';
import { framePng } from '@/ui/pixel/draw';
import { SCENES } from '@/ui/pixel/sprites';

export const APP_GROUP = 'group.com.maciejsobczyk.screentimeblock';
/** Device pixels per art pixel: 32 × 6 = 192 px, crisp at the shield's icon size. */
const SHIELD_SCALE = 6;
/** Bump when the art changes so installed frames are rewritten. */
const ART_VERSION = 2;

/**
 * Write the first frame of each activity into the App Group container, where
 * the patched ShieldConfiguration extension loads it as the shield icon.
 */
export async function ensureShieldImages(): Promise<void> {
  if (Platform.OS !== 'ios') return;
  const container = Paths.appleSharedContainers[APP_GROUP];
  if (!container) return;
  const stamp = new File(container, 'john', `art-v${ART_VERSION}`);
  if (stamp.exists) return;

  new Directory(container, 'john').create({ intermediates: true, idempotent: true });
  for (const activity of Object.keys(SCENES) as JohnActivity[]) {
    const png = framePng(SCENES[activity][0], SHIELD_SCALE);
    if (!png) continue;
    const file = new File(container, shieldImagePath(activity));
    file.create({ overwrite: true });
    await file.write(png);
  }
  stamp.create({ overwrite: true });
}
