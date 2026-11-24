import { BlurMask, Canvas, Circle, Rect, useClock } from '@shopify/react-native-skia';
import { StyleSheet, useWindowDimensions } from 'react-native';
import { useDerivedValue, useReducedMotion } from 'react-native-reanimated';

/** Three soft colour blobs drifting slowly behind a story card. */
export function StoryBackground({ colors }: { colors: [string, string, string, string] }) {
  const { width, height } = useWindowDimensions();
  const clock = useClock();
  const reduceMotion = useReducedMotion();
  const t = useDerivedValue(() => (reduceMotion ? 0 : clock.get() / 1000));

  const a = useDerivedValue(() => width * (0.25 + Math.sin(t.get() * 0.35) * 0.12));
  const b = useDerivedValue(() => height * (0.3 + Math.cos(t.get() * 0.28) * 0.08));
  const c = useDerivedValue(() => width * (0.75 + Math.cos(t.get() * 0.4) * 0.1));
  const d = useDerivedValue(() => height * (0.7 + Math.sin(t.get() * 0.33) * 0.07));
  const e = useDerivedValue(() => width * (0.5 + Math.sin(t.get() * 0.22) * 0.2));

  return (
    <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
      <Rect x={0} y={0} width={width} height={height} color={colors[0]} />
      <Circle cx={a} cy={b} r={width * 0.55} color={colors[1]} opacity={0.75}>
        <BlurMask blur={70} style="normal" />
      </Circle>
      <Circle cx={c} cy={d} r={width * 0.5} color={colors[2]} opacity={0.7}>
        <BlurMask blur={70} style="normal" />
      </Circle>
      <Circle cx={e} cy={height * 0.95} r={width * 0.4} color={colors[3]} opacity={0.6}>
        <BlurMask blur={60} style="normal" />
      </Circle>
    </Canvas>
  );
}
