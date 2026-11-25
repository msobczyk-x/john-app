import { Alert, StyleSheet, View } from 'react-native';

import {
  endVacation,
  onVacation,
  VACATION_LENGTHS,
  vacationDayKeys,
  vacationEnds,
} from '@/domain/life/vacation';
import { useAppStore } from '@/stores/app-store';
import { useRuntimeStore } from '@/stores/runtime-store';
import { AppText, Button, Card, PressableScale } from '@/ui/components';
import { PixelScene } from '@/ui/pixel/PixelScene';
import { fieldStyle, radius, space, useTheme } from '@/ui/theme';

function formatDay(key: string): string {
  return new Date(`${key}T12:00:00`).toLocaleDateString(undefined, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}

/** Days off: nothing is blocked, John packs a suitcase, and the streak waits. */
export function VacationCard() {
  const { colors } = useTheme();
  const now = useRuntimeStore((s) => s.now);
  const vacationDays = useAppStore((s) => s.vacationDays);
  const setVacationDays = useAppStore((s) => s.setVacationDays);
  const away = onVacation(vacationDays, now);
  const until = vacationEnds(vacationDays, now);

  const start = (days: number) =>
    Alert.alert(
      `Take ${days === 1 ? 'today' : `${days} days`} off?`,
      'Nothing is blocked and John goes on vacation. Your streak waits for you; he earns nothing while he is away.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Go on vacation',
          onPress: () => {
            setVacationDays([...new Set([...vacationDays, ...vacationDayKeys(now, days)])]);
            useRuntimeStore.getState().tick();
          },
        },
      ],
    );

  return (
    <Card style={styles.card}>
      <View style={styles.row}>
        <View style={[styles.art, { backgroundColor: colors.raised }]}>
          <PixelScene scene="vacation" size={64} />
        </View>
        <View style={styles.text}>
          <AppText variant="heading">Vacation</AppText>
          <AppText variant="caption" tone="muted">
            {away && until
              ? `John is away until ${formatDay(until)}. Nothing is blocked.`
              : 'Take days off. Blocking pauses and your streak waits.'}
          </AppText>
        </View>
      </View>
      {away ? (
        <Button
          variant="secondary"
          label="I'm back"
          onPress={() => {
            setVacationDays(endVacation(vacationDays, now));
            useRuntimeStore.getState().tick();
          }}
        />
      ) : (
        <View style={styles.lengths}>
          {VACATION_LENGTHS.map((days) => (
            <PressableScale
              key={days}
              accessibilityRole="button"
              accessibilityLabel={days === 1 ? 'Take today off' : `Take ${days} days off`}
              onPress={() => start(days)}
              style={[styles.length, fieldStyle(colors)]}
            >
              <AppText variant="label" align="center">
                {days === 1 ? 'Today' : `${days} days`}
              </AppText>
            </PressableScale>
          ))}
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  art: { width: 64, height: 64, borderRadius: radius.sm, overflow: 'hidden' },
  text: { flex: 1, gap: 2 },
  lengths: { flexDirection: 'row', gap: space.xs },
  length: { flex: 1, paddingVertical: 10 },
});
