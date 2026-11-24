import { StyleSheet, View } from 'react-native';
import Animated, { LinearTransition } from 'react-native-reanimated';

import { AppText, PressableScale } from '@/ui/components';
import { radius, space, useTheme } from '@/ui/theme';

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
    <View style={[styles.row, { backgroundColor: colors.card, borderColor: colors.accentSoft }]}>
      <Round label="−" onPress={() => step(-1)} disabled={idx === 0} />
      <Animated.View layout={LinearTransition} style={styles.value}>
        <AppText variant="title" align="center">
          {formatMinutes(value)}
        </AppText>
        <AppText variant="caption" tone="muted" align="center">
          a day
        </AppText>
      </Animated.View>
      <Round label="+" onPress={() => step(1)} disabled={idx === STEPS.length - 1} />
    </View>
  );
}

function Round({
  label,
  onPress,
  disabled,
}: {
  label: string;
  onPress: () => void;
  disabled: boolean;
}) {
  const { colors } = useTheme();
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={label === '+' ? 'More time' : 'Less time'}
      onPress={onPress}
      disabled={disabled}
      pressedScale={0.88}
      style={[styles.round, { backgroundColor: colors.accent }]}
    >
      <AppText variant="title" tone="inverse">
        {label}
      </AppText>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: space.sm,
    borderRadius: radius.pill,
    borderWidth: 1.5,
  },
  value: { flex: 1 },
  round: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
