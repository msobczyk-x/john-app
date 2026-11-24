import {
  BlurMask,
  Canvas,
  Group,
  LinearGradient,
  Path,
  Skia,
  useClock,
  vec,
} from '@shopify/react-native-skia';
import { useMemo } from 'react';
import { useDerivedValue, useReducedMotion } from 'react-native-reanimated';

/**
 * Flame that flickers on the UI thread; it grows with the streak and turns
 * into a grey ember when the streak is 0.
 */
export function StreakFlame({ streak, size = 56 }: { streak: number; size?: number }) {
  const clock = useClock();
  const reduceMotion = useReducedMotion();
  const lit = streak > 0;
  const intensity = lit ? Math.min(1, 0.65 + streak / 40) : 0.55;

  const outer = useMemo(() => flamePath(size, 1), [size]);
  const inner = useMemo(() => flamePath(size, 0.55), [size]);

  const flicker = useDerivedValue(() => {
    const t = reduceMotion || !lit ? 0 : clock.get() / 1000;
    const sx = intensity * (1 + Math.sin(t * 9) * 0.03);
    const sy = intensity * (1 + Math.sin(t * 6.3) * 0.05 + Math.sin(t * 13) * 0.02);
    return [{ scaleX: sx }, { scaleY: sy }, { skewX: Math.sin(t * 4.1) * 0.05 }];
  });

  return (
    <Canvas style={{ width: size, height: size }}>
      <Group transform={flicker} origin={vec(size / 2, size * 0.95)}>
        {lit ? (
          <Path path={outer} color="#FFB23F" opacity={0.45}>
            <BlurMask blur={size * 0.12} style="normal" />
          </Path>
        ) : null}
        <Path path={outer}>
          <LinearGradient
            start={vec(0, size * 0.1)}
            end={vec(0, size)}
            colors={lit ? ['#FFD25E', '#FF8A3D', '#FF5C7A'] : ['#C9C9D6', '#9A9AAE']}
          />
        </Path>
        <Path path={inner} color={lit ? '#FFF2B8' : '#E4E4EC'} />
      </Group>
    </Canvas>
  );
}

function flamePath(size: number, k: number) {
  const cx = size / 2;
  const bottom = size * 0.95;
  const h = size * 0.85 * k;
  const w = size * 0.32 * k;
  return Skia.PathBuilder.Make()
    .moveTo(cx, bottom - h)
    .cubicTo(
      cx + w * 0.4,
      bottom - h * 0.7,
      cx + w * 1.3,
      bottom - h * 0.45,
      cx + w,
      bottom - h * 0.15,
    )
    .cubicTo(cx + w * 0.8, bottom, cx - w * 0.8, bottom, cx - w, bottom - h * 0.15)
    .cubicTo(cx - w * 1.2, bottom - h * 0.5, cx - w * 0.2, bottom - h * 0.55, cx, bottom - h)
    .close()
    .detach();
}
