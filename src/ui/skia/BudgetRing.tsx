import { Canvas, Path, rect, Skia } from '@shopify/react-native-skia';
import { type ReactNode, useEffect, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  interpolateColor,
  useDerivedValue,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { springs, useTheme } from '@/ui/theme';

type Props = {
  /** 0 … 1 share of today's budget used. */
  progress: number;
  size?: number;
  stroke?: number;
  children?: ReactNode;
};

/** Ring that fills as a budget is spent, shifting green → amber → red. */
export function BudgetRing({ progress, size = 72, stroke = 8, children }: Props) {
  const { colors, dark } = useTheme();
  const value = useSharedValue(0);

  useEffect(() => {
    value.set(withSpring(progress, springs.gentle));
  }, [progress, value]);

  const arc = useMemo(
    () =>
      Skia.PathBuilder.Make()
        .addArc(rect(stroke / 2, stroke / 2, size - stroke, size - stroke), -90, 359.99)
        .detach(),
    [size, stroke],
  );

  const { success, warning, danger } = colors;
  const color = useDerivedValue(() =>
    interpolateColor(value.get(), [0, 0.7, 1], [success, warning, danger]),
  );

  return (
    <View style={{ width: size, height: size }}>
      <Canvas style={StyleSheet.absoluteFill}>
        <Path
          path={arc}
          style="stroke"
          strokeWidth={stroke}
          color={dark ? 'rgba(255,255,255,0.08)' : 'rgba(30,29,74,0.07)'}
        />
        <Path
          path={arc}
          style="stroke"
          strokeWidth={stroke}
          strokeCap="round"
          color={color}
          start={0}
          end={value}
        />
      </Canvas>
      <View style={[StyleSheet.absoluteFill, styles.center]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
});
