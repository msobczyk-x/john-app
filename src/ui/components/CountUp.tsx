import { useEffect, useState } from 'react';
import type { TextProps } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

import { AppText } from './AppText';

type Props = Omit<React.ComponentProps<typeof AppText>, 'children'> & {
  value: number;
  /** Restart the count whenever this changes (e.g. the card becoming visible). */
  playKey: unknown;
  durationMs?: number;
  suffix?: string;
} & Pick<TextProps, 'accessibilityLabel'>;

/** A number that ticks up from zero with an ease-out curve. */
export function CountUp({ value, playKey, durationMs = 900, suffix = '', ...text }: Props) {
  const reduceMotion = useReducedMotion();
  const [shown, setShown] = useState(reduceMotion ? value : 0);

  useEffect(() => {
    if (reduceMotion) return;
    const start = Date.now();
    const timer = setInterval(() => {
      const p = Math.min(1, (Date.now() - start) / durationMs);
      setShown(Math.round(value * (1 - (1 - p) ** 3)));
      if (p >= 1) clearInterval(timer);
    }, 16);
    return () => clearInterval(timer);
  }, [value, playKey, durationMs, reduceMotion]);

  return (
    <AppText {...text} accessibilityLabel={`${value}${suffix}`}>
      {reduceMotion ? value : shown}
      {suffix}
    </AppText>
  );
}
