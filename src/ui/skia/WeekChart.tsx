import { Canvas, DashPathEffect, Line, RoundedRect, vec } from '@shopify/react-native-skia';
import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  GestureDetector,
  useCompetingGestures,
  usePanGesture,
  useTapGesture,
} from 'react-native-gesture-handler';
import {
  Easing,
  type SharedValue,
  useDerivedValue,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { AppText } from '@/ui/components/AppText';
import { Icon } from '@/ui/components/Icon';
import { icons } from '@/ui/icons';
import { space, useTheme } from '@/ui/theme';

export type ChartDay = { label: string; minutes: number; success: boolean | null };

type Props = { days: ChartDay[]; baseline: number | null; width: number; height?: number };

/**
 * Daily minutes as bars against the baseline. Bars rise on mount; dragging
 * across scrubs between days with a haptic tick per day. Days kept under
 * budget carry a small leaf under their label.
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

  const last = days.length - 1;
  // Horizontal drags scrub; vertical drags fail the pan so the parent ScrollView keeps scrolling.
  const pan = usePanGesture({
    activeOffsetX: [-8, 8],
    failOffsetY: [-8, 8],
    onActivate: (e) => {
      'worklet';
      scheduleOnRN(select, Math.max(0, Math.min(last, Math.floor(e.x / slot))));
    },
    onUpdate: (e) => {
      'worklet';
      scheduleOnRN(select, Math.max(0, Math.min(last, Math.floor(e.x / slot))));
    },
  });
  const tap = useTapGesture({
    onActivate: (e) => {
      'worklet';
      scheduleOnRN(select, Math.max(0, Math.min(last, Math.floor(e.x / slot))));
    },
  });
  const gesture = useCompetingGestures(pan, tap);

  const day = days[selected];

  return (
    <View style={{ gap: space.sm }}>
      <View style={styles.readout}>
        <AppText variant="title">{day ? `${day.minutes} min` : '—'}</AppText>
        <AppText variant="caption" tone="muted" style={styles.tabular}>
          {day?.label}
          {baseline !== null ? ` · baseline ${baseline} min` : ''}
        </AppText>
      </View>
      <GestureDetector gesture={gesture}>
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
                d.success === false
                  ? colors.danger
                  : i === selected
                    ? colors.accent
                    : colors.inkMuted
              }
              opacity={i === selected ? 1 : d.success === false ? 0.55 : 0.3}
            />
          ))}
          {baseline !== null ? (
            <Line
              p1={vec(0, y(baseline))}
              p2={vec(width, y(baseline))}
              color={colors.inkMuted}
              strokeWidth={1}
            >
              <DashPathEffect intervals={[4, 4]} />
            </Line>
          ) : null}
        </Canvas>
      </GestureDetector>
      <View style={styles.labels}>
        {days.map((d, i) => (
          <View key={i} style={[styles.day, { width: slot }]}>
            <AppText
              variant="caption"
              tone={i === selected ? 'accent' : 'muted'}
              align="center"
              style={styles.dayLabel}
            >
              {d.label}
            </AppText>
            <View style={styles.leafSlot}>
              {d.success ? (
                <Icon
                  name={icons.leaf}
                  size={12}
                  color={colors.success}
                  accessibilityLabel="Under budget"
                />
              ) : null}
            </View>
          </View>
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
  opacity,
}: {
  x: number;
  width: number;
  top: number;
  bottom: number;
  rise: SharedValue<number>;
  color: string;
  opacity: number;
}) {
  const full = Math.max(4, bottom - top);
  const h = useDerivedValue(() => Math.max(4, full * rise.get()));
  const yy = useDerivedValue(() => bottom - h.get());
  return (
    <RoundedRect x={x} y={yy} width={width} height={h} r={4} color={color} opacity={opacity} />
  );
}

const styles = StyleSheet.create({
  readout: { gap: 2 },
  tabular: { fontVariant: ['tabular-nums'] },
  labels: { flexDirection: 'row' },
  day: { alignItems: 'center', gap: space.xs },
  dayLabel: { fontSize: 12, lineHeight: 16 },
  leafSlot: { height: 12 },
});
