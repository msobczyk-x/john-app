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
  book: icon('book.closed', 'menu_book'),
  briefcase: icon('briefcase', 'work'),
} satisfies Record<string, IconName>;

/** Achievement, wish, hobby, goal and visitor ids → their icon. Unknown ids fall back to a leaf. */
const byId: Record<string, IconName> = {
  // achievements
  'first-good-day': icon('sun.max', 'wb_sunny'),
  baseline: icon('ruler', 'straighten'),
  'urges-10': icon('shield', 'shield'),
  'urges-100': icon('building.columns', 'castle'),
  'streak-7': icon('flame', 'local_fire_department'),
  'streak-30': icon('mountain.2', 'volcano'),
  'saved-10h': icon('hourglass', 'hourglass_empty'),
  // wishes
  'calm-evenings': icon('book', 'menu_book'),
  'good-days': icon('phone', 'call'),
  'hold-the-line': icon('lock', 'lock'),
  'cut-back': icon('fork.knife', 'restaurant'),
  urges: icon('figure.walk', 'directions_walk'),
  // hobbies
  reading: icon('book', 'menu_book'),
  guitar: icon('guitars', 'music_note'),
  training: icon('figure.run', 'fitness_center'),
  painting: icon('paintbrush', 'palette'),
  gardening: icon('camera.macro', 'potted_plant'),
  // goals
  'scroll-less': icon('wind', 'air'),
  'sleep-better': icon('moon', 'bedtime'),
  'focus-work': icon('scope', 'target'),
  'more-hobby': icon('book', 'menu_book'),
  'be-present': icon('person.2', 'group'),
  // visitors
  cat: icon('cat.fill', 'pets'),
  friend: icon('person.2.fill', 'group'),
  bird: icon('bird.fill', 'flutter_dash'),
};

export function iconFor(id: string): IconName {
  return byId[id] ?? icons.leaf;
}
