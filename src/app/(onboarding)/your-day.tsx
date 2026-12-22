import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { GoalId } from '@/domain/life/goals';
import { DEFAULT_DAY, type LifeBlock } from '@/domain/life/schedule';
import { TimeStepper } from '@/features/day/TimeStepper';
import { WEEK } from '@/features/day/weekdays';
import { useAppStore } from '@/stores/app-store';
import { AppText, Button, PressableScale, Screen } from '@/ui/components';
import { fieldStyle, space, useTheme } from '@/ui/theme';

/** The default day, tuned by the goals picked earlier. */
function startingDay(goals: GoalId[]): LifeBlock[] {
  if (!goals.includes('focus-work')) return DEFAULT_DAY;
  // Focus first: keep the morning free of feeds too.
  return DEFAULT_DAY.map((b) => (b.kind === 'morning' ? { ...b, blocksDistractions: true } : b));
}

function byKind(day: LifeBlock[], kind: LifeBlock['kind']): LifeBlock {
  return day.find((b) => b.kind === kind) ?? DEFAULT_DAY.find((b) => b.kind === kind)!;
}

export default function YourDay() {
  const router = useRouter();
  const { colors } = useTheme();
  const goals = useAppStore((s) => s.goals);
  const setDay = useAppStore((s) => s.setDay);
  const completeOnboarding = useAppStore((s) => s.completeOnboarding);
  const [day, setLocalDay] = useState(() => startingDay(goals));
  const work = byKind(day, 'work');
  const sleep = byKind(day, 'sleep');
  const workdays = new Set(work.weekdays ?? WEEK.map((w) => w.day));

  const update = (next: LifeBlock) => setLocalDay(day.map((b) => (b.id === next.id ? next : b)));
  const toggleWorkday = (d: number) => {
    const days = new Set(workdays);
    if (days.has(d)) days.delete(d);
    else days.add(d);
    if (days.size === 0) return;
    update({ ...work, weekdays: days.size === 7 ? undefined : [...days].sort() });
  };

  const finish = () => {
    // Hobby time starts when work ends.
    setDay(day.map((b) => (b.kind === 'hobby' ? { ...b, start: work.end } : b)));
    completeOnboarding();
    router.replace('/');
  };

  return (
    <Screen padTop footer={<Button label="Start the settling-in week" onPress={finish} />}>
      <AppText variant="title">Your day, John&apos;s day</AppText>
      <AppText variant="body" tone="secondary">
        While you work, John works and your distracting apps stay locked. While you sleep, so does
        he. You can fine-tune every block later in the Day tab.
      </AppText>

      <View style={styles.section}>
        <AppText variant="label" tone="secondary">
          Work
        </AppText>
        <TimeStepper
          label="Starts"
          value={work.start}
          onChange={(start) => update({ ...work, start })}
        />
        <TimeStepper label="Ends" value={work.end} onChange={(end) => update({ ...work, end })} />
        <View style={styles.week}>
          {WEEK.map((w) => {
            const active = workdays.has(w.day);
            return (
              <PressableScale
                key={w.day}
                accessibilityRole="checkbox"
                accessibilityLabel={`Work on ${w.long}`}
                accessibilityState={{ checked: active }}
                onPress={() => toggleWorkday(w.day)}
                style={[styles.dayChip, fieldStyle(colors, active)]}
              >
                <AppText variant="label" align="center">
                  {w.short}
                </AppText>
              </PressableScale>
            );
          })}
        </View>
      </View>

      <View style={styles.section}>
        <AppText variant="label" tone="secondary">
          Sleep
        </AppText>
        <TimeStepper
          label="Bedtime"
          value={sleep.start}
          onChange={(start) => update({ ...sleep, start })}
        />
        <TimeStepper
          label="Wake up"
          value={sleep.end}
          onChange={(end) => update({ ...sleep, end })}
        />
      </View>

      <AppText variant="caption" tone="muted">
        For the first 7 days nothing is blocked: John learns your rhythm so he can reward real
        progress afterwards.
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { gap: space.sm },
  week: { flexDirection: 'row', gap: space.xs },
  dayChip: { flex: 1, paddingVertical: 10 },
});
