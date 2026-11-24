import { FadeIn, FadeInDown } from 'react-native-reanimated';

import { durations, ease } from '@/ui/theme';

const MAX_STAGGERED = 6;

/** The one entrance: a short fade and 8px rise, staggered for the first few items. */
export function enter(index = 0) {
  return FadeInDown.duration(durations.enter)
    .easing(ease)
    .delay(Math.min(index, MAX_STAGGERED - 1) * durations.stagger)
    .withInitialValues({ opacity: 0, transform: [{ translateY: 8 }] });
}

/** For overlays and story cards: fade in place, no travel. */
export function appear(delay = 0) {
  return FadeIn.duration(durations.enter).easing(ease).delay(delay);
}
