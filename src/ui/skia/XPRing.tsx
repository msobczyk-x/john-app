import { Canvas, Path, rect, Skia, SweepGradient, vec } from '@shopify/react-native-skia';
import { type ReactNode, useEffect, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSharedValue, withSpring } from 'react-native-reanimated';

import { springs, useTheme } from '@/ui/theme';

/** Level ring: fills with XP inside the current level, with a violet→pink sweep. */
export function XPRing({
  ratio,
  size = 120,
  stroke = 12,
  children,
}: {
  ratio: number;
  size?: number;
  stroke?: number;
  children?: ReactNode;
}) {
  const { colors, dark } = useTheme();
  const value = useSharedValue(0);
  useEffect(() => {
    value.set(withSpring(Math.min(1, Math.max(0, ratio)), springs.gentle));
  }, [ratio, value]);

  const arc = useMemo(
    () =>
      Skia.PathBuilder.Make()
        .addArc(rect(stroke / 2, stroke / 2, size - stroke, size - stroke), -90, 359.99)
        .detach(),
    [size, stroke],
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
        <Path path={arc} style="stroke" strokeWidth={stroke} strokeCap="round" end={value}>
          <SweepGradient
            c={vec(size / 2, size / 2)}
            colors={[colors.accent, '#C86BFA', '#FF8FA8', colors.accent]}
          />
        </Path>
      </Canvas>
      <View style={[StyleSheet.absoluteFill, styles.center]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({ center: { alignItems: 'center', justifyContent: 'center' } });
