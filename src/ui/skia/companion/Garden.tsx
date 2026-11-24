import { Circle, Group, Path, Skia } from '@shopify/react-native-skia';
import { useEffect, useMemo } from 'react';
import {
  Easing,
  type SharedValue,
  useDerivedValue,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

/** Where plant n grows, as a fraction of the width, alternating around the companion. */
const SLOTS = [0.14, 0.86, 0.06, 0.94, 0.24, 0.76, 0.32];
const BLOOMS = ['#FF8FA8', '#FFC83D', '#D98E6A', '#FFFFFF', '#FF8FA8', '#7FE0B0', '#FFC83D'];

/** One plant per recent good day; new plants draw their stem, then bloom. */
export function Garden({
  size,
  groundY,
  plants,
}: {
  size: number;
  groundY: number;
  plants: number;
}) {
  return (
    <Group>
      {SLOTS.slice(0, plants).map((x, i) => (
        <Plant key={i} index={i} x={x * size} groundY={groundY} size={size} />
      ))}
    </Group>
  );
}

function Plant({
  index,
  x,
  groundY,
  size,
}: {
  index: number;
  x: number;
  groundY: number;
  size: number;
}) {
  const grow = useSharedValue(0);
  useEffect(() => {
    grow.set(
      withDelay(index * 120, withTiming(1, { duration: 900, easing: Easing.out(Easing.cubic) })),
    );
  }, [grow, index]);

  const height = size * (0.1 + (index % 3) * 0.03);
  const stem = useMemo(
    () =>
      Skia.PathBuilder.Make()
        .moveTo(x, groundY)
        .quadTo(x + (index % 2 ? 1 : -1) * size * 0.02, groundY - height * 0.5, x, groundY - height)
        .detach(),
    [x, groundY, height, index, size],
  );

  return (
    <Group>
      <Path
        path={stem}
        style="stroke"
        strokeWidth={size * 0.01}
        strokeCap="round"
        color="#3DBB76"
        end={grow}
      />
      <Bloom grow={grow} x={x} y={groundY - height} r={size * 0.022} color={BLOOMS[index]} />
    </Group>
  );
}

function Bloom({
  grow,
  x,
  y,
  r,
  color,
}: {
  grow: SharedValue<number>;
  x: number;
  y: number;
  r: number;
  color: string;
}) {
  const radius = useDerivedValue(() => Math.max(0, (grow.get() - 0.7) / 0.3) * r);
  return <Circle cx={x} cy={y} r={radius} color={color} />;
}
