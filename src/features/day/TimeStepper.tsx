import { StyleSheet, View } from 'react-native';

import { formatClock } from '@/domain/life/shield';
import type { ClockTime } from '@/domain/time';
import { AppText, Icon, PressableScale } from '@/ui/components';
import { icons } from '@/ui/icons';
import { fieldStyle, radius, space, useTheme } from '@/ui/theme';

const STEP_MIN = 15;

function shift(t: ClockTime, minutes: number): ClockTime {
  const total = (((t.hour * 60 + t.minute + minutes) % 1440) + 1440) % 1440;
  return { hour: Math.floor(total / 60), minute: total % 60 };
}

/** A clock time nudged in 15-minute steps, wrapping around midnight. */
export function TimeStepper({
  label,
  value,
  onChange,
}: {
  label: string;
  value: ClockTime;
  onChange: (t: ClockTime) => void;
}) {
  const { colors } = useTheme();
  return (
    <View style={[styles.row, fieldStyle(colors), styles.radius]}>
      <Step
        label={`${label} 15 minutes earlier`}
        icon={icons.minus}
        onPress={() => onChange(shift(value, -STEP_MIN))}
      />
      <View style={styles.value} accessible accessibilityLabel={`${label} ${formatClock(value)}`}>
        <AppText variant="caption" tone="muted" align="center">
          {label}
        </AppText>
        <AppText variant="title" align="center">
          {formatClock(value)}
        </AppText>
      </View>
      <Step
        label={`${label} 15 minutes later`}
        icon={icons.plus}
        onPress={() => onChange(shift(value, STEP_MIN))}
      />
    </View>
  );
}

function Step({
  label,
  icon,
  onPress,
}: {
  label: string;
  icon: typeof icons.plus;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={[styles.round, { backgroundColor: colors.raised }]}
    >
      <Icon name={icon} size={20} color={colors.ink} />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', padding: space.sm, flex: 1 },
  radius: { borderRadius: radius.lg },
  value: { flex: 1 },
  round: {
    width: 40,
    height: 40,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
