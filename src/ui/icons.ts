import type { AndroidSymbol, SFSymbol } from 'expo-symbols';

export type IconName = { ios: SFSymbol; android: AndroidSymbol };

const icon = (ios: SFSymbol, android: AndroidSymbol): IconName => ({ ios, android });

export const icons = {
  leaf: icon('leaf.fill', 'eco'),
  lock: icon('lock', 'lock'),
  chevron: icon('chevron.right', 'chevron_right'),
  close: icon('xmark', 'close'),
  check: icon('checkmark', 'check'),
  minus: icon('minus', 'remove'),
  plus: icon('plus', 'add'),
  flame: icon('flame', 'local_fire_department'),
  coin: icon('dollarsign.circle.fill', 'paid'),
  sparkles: icon('sparkles', 'auto_awesome'),
  heart: icon('heart.fill', 'favorite'),
  bag: icon('bag', 'shopping_bag'),
  calendar: icon('calendar', 'calendar_today'),
  trash: icon('trash', 'delete'),
  info: icon('info.circle', 'info'),
} satisfies Record<string, IconName>;

/** Achievement and challenge ids → their icon. Unknown ids fall back to a leaf. */
const byId: Record<string, IconName> = {
  // achievements
  'first-good-day': icon('sun.max', 'wb_sunny'),
  baseline: icon('ruler', 'straighten'),
  'urges-10': icon('shield', 'shield'),
  'urges-100': icon('building.columns', 'castle'),
  'streak-7': icon('flame', 'local_fire_department'),
  'streak-30': icon('mountain.2', 'volcano'),
  'level-5': icon('star', 'star'),
  'challenge-1': icon('medal', 'military_tech'),
  'saved-10h': icon('hourglass', 'hourglass_empty'),
  // challenges
  'good-days-5': icon('leaf', 'potted_plant'),
  'no-unlocks-3': icon('lock', 'lock'),
  'cut-20': icon('scissors', 'content_cut'),
};

export function iconFor(id: string): IconName {
  return byId[id] ?? icons.leaf;
}
