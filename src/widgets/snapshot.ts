import { activityFor, blockAt, type LifeBlock } from '@/domain/life/schedule';
import { shieldImagePath } from '@/domain/life/shield';
import { blockLine, formatCoins, STATUS } from '@/features/life/copy';

import type { CompanionWidgetProps } from './types';

export type SnapshotInput = {
  day: LifeBlock[];
  streak: number;
  money: number;
  /** file:// URI of the App Group container, or null where there is none. */
  containerUri: string | null;
};

/** The widget at moment `at`: what John is doing then, pre-formatted (layouts cannot compute). */
export function widgetSnapshot(i: SnapshotInput, at: number): CompanionWidgetProps {
  const block = blockAt(i.day, new Date(at));
  const activity = activityFor(block);
  const base = i.containerUri?.replace(/\/?$/, '/');
  return {
    title: STATUS[activity],
    subtitle: blockLine(block),
    streak: i.streak,
    money: formatCoins(i.money),
    image: base ? `${base}${shieldImagePath(activity)}` : '',
  };
}
