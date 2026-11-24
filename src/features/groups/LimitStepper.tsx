import { StyleSheet, View } from 'react-native';
import Animated, { LinearTransition } from 'react-native-reanimated';

import { AppText, Icon, PressableScale } from '@/ui/components';
import { icons } from '@/ui/icons';
import { fieldStyle, radius, space, useTheme } from '@/ui/theme';

const STEPS = [5, 10, 15, 20, 30, 45, 60, 90, 120, 180];

function formatMinutes(m: number): string {
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  const rest = m % 60;
  return rest ? `${h} h ${rest} min` : `${h} h`;
}

export function LimitStepper({
  value,
  onChange,
}: {
  value: number;
  onChange: (v: number) => void;
}) {
  const { colors } = useTheme();
  const idx = Math.max(
    0,
    STEPS.findIndex((s) => s >= value),
  );
  const step = (dir: -1 | 1) => onChange(STEPS[Math.min(STEPS.length - 1, Math.max(0, idx + dir))]);

  return (
    <View style={[styles.row, fieldStyle(colors), styles.rowRadius]}>
      <Round more={false} onPress={() => step(-1)} disabled={idx === 0} />
      <Animated.View layout={LinearTransition} style={styles.value}>
        <AppText variant="title" align="center" style={styles.tabular}>
          {formatMinutes(value)}
        </AppText>
        <AppText variant="caption" tone="muted" align="center">
          a day
        </AppText>
      </Animated.View>
      <Round more onPress={() => step(1)} disabled={idx === STEPS.length - 1} />
    </View>
  );
}

function Round({
  more,
  onPress,
  disabled,
}: {
  more: boolean;
  onPress: () => void;
  disabled: boolean;
}) {
  const { colors } = useTheme();
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={more ? 'More time' : 'Less time'}
      onPress={onPress}
      disabled={disabled}
      style={[styles.round, { backgroundColor: colors.raised }]}
    >
      <Icon name={more ? icons.plus : icons.minus} size={20} color={colors.ink} />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: space.sm,
  },
  rowRadius: { borderRadius: radius.lg },
  tabular: { fontVariant: ['tabular-nums'] },
  value: { flex: 1 },
  round: {
    width: 48,
    height: 48,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
