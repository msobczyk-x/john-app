import {
  BlurMask,
  Canvas,
  Circle,
  Path,
  RadialGradient,
  rect,
  Skia,
  vec,
} from '@shopify/react-native-skia';
import * as Haptics from 'expo-haptics';
import { useEffect, useEffectEvent, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  Easing,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { AppText } from '@/ui/components/AppText';
import { useTheme } from '@/ui/theme';

const HALF_BREATH_MS = 4000;

type Props = {
  seconds: number;
  size: number;
  onDone: () => void;
};

/** Guided 4s-in / 4s-out breathing with a countdown ring and a haptic on each turn. */
export function BreathingOrb({ seconds, size, onDone }: Props) {
  const { colors } = useTheme();
  const reduceMotion = useReducedMotion();
  const breath = useSharedValue(0);
  const elapsed = useSharedValue(0);
  const [phase, setPhase] = useState<'in' | 'out'>('in');
  const [left, setLeft] = useState(seconds);
  const finish = useEffectEvent(onDone);

  useEffect(() => {
    if (!reduceMotion) {
      const ease = Easing.inOut(Easing.sin);
      breath.set(
        withRepeat(
          withSequence(
            withTiming(1, { duration: HALF_BREATH_MS, easing: ease }),
            withTiming(0, { duration: HALF_BREATH_MS, easing: ease }),
          ),
          -1,
        ),
      );
    }
    elapsed.set(withTiming(1, { duration: seconds * 1000, easing: Easing.linear }));

    const start = Date.now();
    let lastPhase: 'in' | 'out' = 'in';
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft);
    const timer = setInterval(() => {
      const ms = Date.now() - start;
      const next = Math.floor(ms / HALF_BREATH_MS) % 2 === 0 ? 'in' : 'out';
      if (next !== lastPhase) {
        lastPhase = next;
        setPhase(next);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft);
      }
      setLeft(Math.max(0, Math.ceil(seconds - ms / 1000)));
      if (ms >= seconds * 1000) {
        clearInterval(timer);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        finish();
      }
    }, 200);
    return () => clearInterval(timer);
  }, [seconds, reduceMotion, breath, elapsed]);

  const c = size / 2;
  const minR = size * 0.2;
  const maxR = size * 0.34;
  const radius = useDerivedValue(() => minR + (maxR - minR) * breath.get());
  const glow = useDerivedValue(() => radius.get() * 1.15);
  const ring = useMemo(
    () =>
      Skia.PathBuilder.Make()
        .addArc(rect(8, 8, size - 16, size - 16), -90, 359.99)
        .detach(),
    [size],
  );

  return (
    <View style={{ width: size, height: size }}>
      <Canvas style={StyleSheet.absoluteFill}>
        <Path path={ring} style="stroke" strokeWidth={4} color={colors.accentSoft} opacity={0.35} />
        <Path
          path={ring}
          style="stroke"
          strokeWidth={4}
          strokeCap="round"
          color={colors.accent}
          end={elapsed}
        />
        <Circle cx={c} cy={c} r={glow} color={colors.accentSoft} opacity={0.5}>
          <BlurMask blur={24} style="normal" />
        </Circle>
        <Circle cx={c} cy={c} r={radius}>
          <RadialGradient c={vec(c * 0.85, c * 0.8)} r={maxR} colors={['#C8C7FF', colors.accent]} />
        </Circle>
      </Canvas>
      <View style={[StyleSheet.absoluteFill, styles.center]} pointerEvents="none">
        <AppText variant="heading" tone="inverse">
          {phase === 'in' ? 'Breathe in' : 'Breathe out'}
        </AppText>
        <AppText variant="caption" tone="inverse">
          {left}s
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center', gap: 2 },
});
