import { Canvas, Path, rect, Skia } from '@shopify/react-native-skia';
import * as Haptics from 'expo-haptics';
import { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Easing, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { AppText } from '@/ui/components/AppText';
import { springs, useTheme } from '@/ui/theme';

type Props = {
  label: string;
  onConfirm: () => void;
  durationMs?: number;
  size?: number;
  disabled?: boolean;
};

function tick() {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
}

/** A round button that only fires after being held while its ring fills. */
export function HoldToConfirm({
  label,
  onConfirm,
  durationMs = 1400,
  size = 132,
  disabled,
}: Props) {
  const { colors } = useTheme();
  const progress = useSharedValue(0);
  const ring = useMemo(
    () =>
      Skia.PathBuilder.Make()
        .addArc(rect(6, 6, size - 12, size - 12), -90, 359.99)
        .detach(),
    [size],
  );

  const confirm = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onConfirm();
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint="Press and hold"
      disabled={disabled}
      onPressIn={() => {
        tick();
        progress.set(
          withTiming(1, { duration: durationMs, easing: Easing.linear }, (finished) => {
            if (finished) scheduleOnRN(confirm);
          }),
        );
      }}
      onPressOut={() => {
        if (progress.get() < 1) progress.set(withSpring(0, springs.snappy));
      }}
      style={{ width: size, height: size, opacity: disabled ? 0.4 : 1 }}
    >
      <Canvas style={StyleSheet.absoluteFill}>
        <Path path={ring} style="stroke" strokeWidth={6} color={colors.accentSoft} opacity={0.35} />
        <Path
          path={ring}
          style="stroke"
          strokeWidth={6}
          strokeCap="round"
          color={colors.accent}
          end={progress}
        />
      </Canvas>
      <View
        style={[
          styles.inner,
          { margin: 14, backgroundColor: colors.accent, borderRadius: (size - 28) / 2 },
        ]}
      >
        <AppText variant="caption" tone="inverse" align="center">
          {label}
        </AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  inner: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 8 },
});
