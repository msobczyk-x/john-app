import { Canvas, DashPathEffect, Line, RoundedRect, vec } from '@shopify/react-native-skia';
import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import {
  Easing,
  type SharedValue,
  useDerivedValue,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { AppText } from '@/ui/components/AppText';
import { space, useTheme } from '@/ui/theme';

export type ChartDay = { label: string; minutes: number; success: boolean | null };

type Props = { days: ChartDay[]; baseline: number | null; width: number; height?: number };

/**
 * Daily minutes as bars against the baseline. Bars rise on mount; dragging
 * across scrubs between days with a haptic tick per day.
 */
export function WeekChart({ days, baseline, width, height = 140 }: Props) {
  const { colors } = useTheme();
  const rise = useSharedValue(0);
  // null = follow the latest day; a scrub pins a specific one.
  const [picked, setPicked] = useState<number | null>(null);
  const selected = Math.min(picked ?? days.length - 1, days.length - 1);

  useEffect(() => {
    rise.set(0);
    rise.set(withTiming(1, { duration: 700, easing: Easing.out(Easing.cubic) }));
  }, [days, rise]);

  const max = Math.max(30, baseline ?? 0, ...days.map((d) => d.minutes)) * 1.15;
  const slot = width / Math.max(1, days.length);
  const barW = Math.min(28, slot * 0.55);
  const y = (m: number) => height - (m / max) * height;

  const select = (i: number) => {
    if (i !== selected) Haptics.selectionAsync();
    setPicked(i);
  };

  const pan = usePanGesture({
    minDistance: 0,
    onBegin: (e) => {
      'worklet';
      scheduleOnRN(select, Math.max(0, Math.min(days.length - 1, Math.floor(e.x / slot))));
    },
    onUpdate: (e) => {
      'worklet';
      scheduleOnRN(select, Math.max(0, Math.min(days.length - 1, Math.floor(e.x / slot))));
    },
  });

  const day = days[selected];

  return (
    <View style={{ gap: space.sm }}>
      <View style={styles.readout}>
        <AppText variant="title">{day ? `${day.minutes} min` : '—'}</AppText>
        <AppText variant="caption" tone="muted">
          {day?.label}
          {baseline !== null ? ` · baseline ${baseline} min` : ''}
        </AppText>
      </View>
      <GestureDetector gesture={pan}>
        <Canvas style={{ width, height }}>
          {days.map((d, i) => (
            <Bar
              key={i}
              x={i * slot + (slot - barW) / 2}
              width={barW}
              top={y(d.minutes)}
              bottom={height}
              rise={rise}
              color={
                i === selected
                  ? colors.accent
                  : d.success === false
                    ? colors.danger
                    : d.success
                      ? colors.success
                      : colors.accentSoft
              }
            />
          ))}
          {baseline !== null ? (
            <Line
              p1={vec(0, y(baseline))}
              p2={vec(width, y(baseline))}
              color={colors.inkMuted}
              strokeWidth={1.5}
            >
              <DashPathEffect intervals={[6, 6]} />
            </Line>
          ) : null}
        </Canvas>
      </GestureDetector>
      <View style={styles.labels}>
        {days.map((d, i) => (
          <AppText
            key={i}
            variant="caption"
            tone={i === selected ? 'accent' : 'muted'}
            align="center"
            style={{ width: slot }}
          >
            {d.label.slice(0, 1)}
          </AppText>
        ))}
      </View>
    </View>
  );
}

function Bar({
  x,
  width,
  top,
  bottom,
  rise,
  color,
}: {
  x: number;
  width: number;
  top: number;
  bottom: number;
  rise: SharedValue<number>;
  color: string;
}) {
  const full = Math.max(4, bottom - top);
  const h = useDerivedValue(() => Math.max(4, full * rise.get()));
  const yy = useDerivedValue(() => bottom - h.get());
  return <RoundedRect x={x} y={yy} width={width} height={h} r={width / 3} color={color} />;
}

const styles = StyleSheet.create({
  readout: { gap: 2 },
  labels: { flexDirection: 'row' },
});
