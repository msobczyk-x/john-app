import { Canvas, Circle, Group, Path, rect, Skia, vec } from '@shopify/react-native-skia';
import * as Haptics from 'expo-haptics';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, {
  Easing,
  type SharedValue,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { Companion } from '@/ui/skia/companion';
import { springs, useTheme } from '@/ui/theme';

export const TAPS_TO_HATCH = 3;
const PARTICLES = 14;

type Props = {
  size: number;
  onHatched: () => void;
};

/**
 * Tap the egg: each tap wobbles it and grows the crack; the last tap splits the
 * shell, bursts confetti and reveals the companion.
 */
export function EggHatch({ size, onHatched }: Props) {
  const { colors } = useTheme();
  const [taps, setTaps] = useState(0);
  const hatched = taps >= TAPS_TO_HATCH;

  const wobble = useSharedValue(0);
  const crack = useSharedValue(0);
  const split = useSharedValue(0);
  const burst = useSharedValue(0);
  const reveal = useSharedValue(0);

  const cx = size / 2;
  const eggW = size * 0.42;
  const eggH = size * 0.54;
  const top = size * 0.18;
  const crackY = top + eggH * 0.48;

  const egg = useMemo(() => {
    const hw = eggW / 2;
    const bottom = top + eggH;
    return Skia.PathBuilder.Make()
      .moveTo(cx, top)
      .cubicTo(
        cx + hw * 0.95,
        top,
        cx + hw * 1.08,
        bottom - eggH * 0.35,
        cx + hw * 0.98,
        bottom - eggH * 0.22,
      )
      .cubicTo(cx + hw * 0.85, bottom, cx - hw * 0.85, bottom, cx - hw * 0.98, bottom - eggH * 0.22)
      .cubicTo(cx - hw * 1.08, bottom - eggH * 0.35, cx - hw * 0.95, top, cx, top)
      .close()
      .detach();
  }, [cx, eggW, eggH, top]);

  const crackPath = useMemo(() => {
    const b = Skia.PathBuilder.Make().moveTo(cx - eggW * 0.55, crackY);
    const teeth = 7;
    for (let i = 1; i <= teeth; i++) {
      b.lineTo(
        cx - eggW * 0.55 + (eggW * 1.1 * i) / teeth,
        crackY + (i % 2 ? -eggH * 0.05 : eggH * 0.04),
      );
    }
    return b.detach();
  }, [cx, eggW, eggH, crackY]);

  const eggTransform = useDerivedValue(() => [{ rotate: wobble.get() }]);
  const topTransform = useDerivedValue(() => [
    { translateY: -split.get() * size * 0.35 },
    { translateX: -split.get() * size * 0.1 },
    { rotate: -split.get() * 0.7 },
  ]);
  const bottomTransform = useDerivedValue(() => [{ translateY: split.get() * size * 0.2 }]);
  const shellOpacity = useDerivedValue(() => 1 - split.get());

  const companionStyle = useAnimatedStyle(() => ({
    opacity: reveal.get(),
    transform: [{ scale: 0.6 + reveal.get() * 0.4 }],
  }));

  const onTap = () => {
    if (hatched) return;
    const next = taps + 1;
    setTaps(next);
    wobble.set(
      withSequence(
        withTiming(0.12, { duration: 70 }),
        withTiming(-0.12, { duration: 110 }),
        withSpring(0, springs.bouncy),
      ),
    );
    crack.set(
      withTiming(next / TAPS_TO_HATCH, { duration: 260, easing: Easing.out(Easing.cubic) }),
    );

    if (next < TAPS_TO_HATCH) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    split.set(withDelay(200, withTiming(1, { duration: 700, easing: Easing.out(Easing.cubic) })));
    burst.set(withDelay(200, withTiming(1, { duration: 900, easing: Easing.out(Easing.quad) })));
    reveal.set(withDelay(450, withSpring(1, springs.bouncy)));
    setTimeout(onHatched, 1200);
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        hatched ? 'Your companion hatched' : `Tap the egg (${taps} of ${TAPS_TO_HATCH})`
      }
      onPress={onTap}
      style={{ width: size, height: size }}
    >
      <Animated.View style={[StyleSheet.absoluteFill, styles.center, companionStyle]}>
        <Companion size={size * 0.8} mood="happy" health={100} />
      </Animated.View>

      <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
        {Array.from({ length: PARTICLES }, (_, i) => (
          <Particle key={i} index={i} burst={burst} cx={cx} cy={crackY} size={size} />
        ))}
        <Group transform={eggTransform} origin={vec(cx, top + eggH)} opacity={shellOpacity}>
          <Group transform={topTransform} origin={vec(cx, crackY)}>
            <Group clip={rect(0, 0, size, crackY)}>
              <Path path={egg} color="#FFF6E5" />
              <Circle
                cx={cx - eggW * 0.18}
                cy={top + eggH * 0.25}
                r={eggW * 0.07}
                color={colors.accentSoft}
              />
            </Group>
          </Group>
          <Group transform={bottomTransform}>
            <Group clip={rect(0, crackY, size, size)}>
              <Path path={egg} color="#FFF6E5" />
              <Circle
                cx={cx + eggW * 0.2}
                cy={top + eggH * 0.7}
                r={eggW * 0.09}
                color={colors.accentSoft}
              />
              <Circle
                cx={cx - eggW * 0.22}
                cy={top + eggH * 0.82}
                r={eggW * 0.05}
                color={colors.accentSoft}
              />
            </Group>
          </Group>
          <Group clip={egg}>
            <Path
              path={crackPath}
              style="stroke"
              strokeWidth={3}
              strokeJoin="round"
              color="#C9A77A"
              end={crack}
            />
          </Group>
        </Group>
      </Canvas>
    </Pressable>
  );
}

function Particle({
  index,
  burst,
  cx,
  cy,
  size,
}: {
  index: number;
  burst: SharedValue<number>;
  cx: number;
  cy: number;
  size: number;
}) {
  const angle = (index / PARTICLES) * Math.PI * 2;
  const distance = size * (0.28 + (index % 3) * 0.07);
  const palette = ['#5E5CE6', '#34C77B', '#FFB23F', '#FF5C7A'];
  const pos = useDerivedValue(() =>
    vec(
      cx + Math.cos(angle) * distance * burst.get(),
      cy + Math.sin(angle) * distance * burst.get(),
    ),
  );
  const opacity = useDerivedValue(() => (burst.get() === 0 ? 0 : 1 - burst.get()));
  return (
    <Circle c={pos} r={size * 0.018} color={palette[index % palette.length]} opacity={opacity} />
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
});
