import { Canvas, Group, RoundedRect } from '@shopify/react-native-skia';
import { useEffect, useMemo } from 'react';
import { StyleSheet, useWindowDimensions } from 'react-native';
import {
  Easing,
  type SharedValue,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

// Moss, leaf, amber, clay, cream: the garden's own colours.
const COLORS = ['#3F6B3A', '#7FB069', '#D9A441', '#B4532A', '#F2E6CF', '#D98E6A'];
const PIECES = 70;

type Piece = {
  x: number;
  drift: number;
  delay: number;
  spin: number;
  w: number;
  h: number;
  color: string;
};

/** Deterministic pseudo-random layout so re-renders do not reshuffle pieces. */
function makePieces(seedKey: number, width: number): Piece[] {
  let seed = seedKey * 9301 + 49297;
  const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  return Array.from({ length: PIECES }, (_, i) => ({
    x: rnd() * width,
    drift: (rnd() - 0.5) * 160,
    delay: rnd() * 0.35,
    spin: (rnd() - 0.5) * 14,
    w: 6 + rnd() * 6,
    h: 10 + rnd() * 8,
    color: COLORS[i % COLORS.length],
  }));
}

/** One full-screen burst of falling confetti; replays whenever `burstKey` changes. */
export function Confetti({ burstKey, duration = 2600 }: { burstKey: number; duration?: number }) {
  const { width, height } = useWindowDimensions();
  const reduceMotion = useReducedMotion();
  const t = useSharedValue(0);

  const pieces = useMemo(() => makePieces(burstKey, width), [burstKey, width]);

  useEffect(() => {
    if (reduceMotion || burstKey === 0) return;
    t.set(0);
    t.set(withTiming(1, { duration, easing: Easing.linear }));
  }, [burstKey, duration, reduceMotion, t]);

  if (reduceMotion) return null;
  return (
    <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
      {pieces.map((p, i) => (
        <ConfettiPiece key={i} piece={p} t={t} height={height} />
      ))}
    </Canvas>
  );
}

function ConfettiPiece({
  piece,
  t,
  height,
}: {
  piece: Piece;
  t: SharedValue<number>;
  height: number;
}) {
  const transform = useDerivedValue(() => {
    const local = Math.max(0, Math.min(1, (t.get() - piece.delay) / (1 - piece.delay)));
    const fall = Easing.in(Easing.quad)(local);
    return [
      { translateX: piece.x + piece.drift * local },
      { translateY: -40 + fall * (height + 80) },
      { rotate: piece.spin * local },
    ];
  });
  const opacity = useDerivedValue(() => (t.get() <= piece.delay || t.get() >= 1 ? 0 : 1));
  return (
    <Group transform={transform} opacity={opacity}>
      <RoundedRect
        x={-piece.w / 2}
        y={-piece.h / 2}
        width={piece.w}
        height={piece.h}
        r={2}
        color={piece.color}
      />
    </Group>
  );
}
