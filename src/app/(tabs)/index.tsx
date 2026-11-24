import { useRouter } from 'expo-router';
import ExpoScreenTime from 'expo-screen-time';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { FadeInDown, LinearTransition } from 'react-native-reanimated';

import { moodFromBudgets } from '@/domain/companion/mood';
import { baselineDaysLeft, BASELINE_DAYS } from '@/domain/usage/usage';
import { useProgress } from '@/features/progress/useProgress';
import { useTodayUsage } from '@/features/today/useTodayUsage';
import { FEATURES } from '@/screentime/permissions';
import { useAppStore } from '@/stores/app-store';
import { useRuntimeStore } from '@/stores/runtime-store';
import { AppText, Button, Card, PressableScale, Screen } from '@/ui/components';
import { BudgetRing } from '@/ui/skia/BudgetRing';
import { Companion } from '@/ui/skia/companion';
import { StreakFlame } from '@/ui/skia/StreakFlame';
import { space, useTheme } from '@/ui/theme';

function greeting(hour: number): string {
  if (hour < 5) return 'Still up?';
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export default function Today() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { colors } = useTheme();
  const groups = useAppStore((s) => s.groups);
  const name = useAppStore((s) => s.companionName);
  const baselineStartedAt = useAppStore((s) => s.baselineStartedAt);
  const syncError = useRuntimeStore((s) => s.syncError);
  const now = useRuntimeStore((s) => s.now);
  const usage = useTodayUsage(groups);
  const progress = useProgress();

  const daysLeft = baselineDaysLeft(baselineStartedAt, now);
  const mood = moodFromBudgets(usage.map((u) => u.progress));
  const moodLine = {
    happy: `${name} is thriving. Keep it up!`,
    neutral: `${name} is a little worried about your budget.`,
    sleepy: `${name} is napping until tomorrow.`,
  }[mood];

  return (
    <Screen padTop tabBar>
      <Animated.View entering={FadeInDown.springify().damping(16)} style={styles.header}>
        <View style={{ flex: 1 }}>
          <AppText variant="caption" tone="muted">
            {greeting(new Date(now).getHours()).toUpperCase()}
          </AppText>
          <AppText variant="title">{moodLine}</AppText>
        </View>
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel={`Level ${progress.level.level}, ${progress.streak.current}-day streak. Open progress`}
          onPress={() => router.push('/progress')}
          style={[styles.chip, { backgroundColor: colors.card }]}
        >
          <StreakFlame streak={progress.streak.current} size={32} />
          <View>
            <AppText variant="heading">{progress.streak.current}</AppText>
            <AppText variant="caption" tone="muted">
              Lv {progress.level.level}
            </AppText>
          </View>
        </PressableScale>
      </Animated.View>

      <View style={styles.companion}>
        <Companion
          size={Math.min(width - space.md * 2, 300)}
          mood={mood}
          health={progress.health}
          stage={progress.stage}
          accessories={progress.accessories}
          plants={progress.plants}
        />
      </View>

      {syncError ? (
        <Card style={{ borderColor: colors.danger, borderWidth: 1.5 }}>
          <AppText variant="heading">Limits are paused</AppText>
          <AppText variant="caption" tone="muted">
            {syncError.includes('UNAUTHORIZED')
              ? 'Screen Time access is off, so nothing can be blocked.'
              : syncError}
          </AppText>
          <Button
            variant="secondary"
            label="Turn it back on"
            onPress={() => ExpoScreenTime.requestScreenTimePermissionsAsync({ features: FEATURES })}
          />
        </Card>
      ) : null}

      {daysLeft > 0 ? (
        <Card>
          <AppText variant="heading">
            Baseline week · day {BASELINE_DAYS - daysLeft + 1} of {BASELINE_DAYS}
          </AppText>
          <AppText variant="caption" tone="muted">
            Use your phone as usual. Limits switch on in {daysLeft} day{daysLeft === 1 ? '' : 's'},
            once we know what normal looks like for you.
          </AppText>
        </Card>
      ) : null}

      <AppText variant="caption" tone="muted">
        TODAY
      </AppText>
      {usage.length === 0 ? (
        <Card>
          <AppText variant="body" tone="muted">
            No limits yet.
          </AppText>
          <Button label="Add a limit" onPress={() => router.push('/group/new')} />
        </Card>
      ) : (
        usage.map(({ group, used, progress, reached }, i) => (
          <Animated.View
            key={group.id}
            entering={FadeInDown.delay(i * 60)
              .springify()
              .damping(16)}
            layout={LinearTransition}
          >
            <PressableScale
              accessibilityRole="button"
              accessibilityLabel={`${group.name}, ${used} of ${group.dailyLimitMin} minutes used`}
              pressedScale={0.98}
              onPress={() =>
                reached
                  ? router.push({ pathname: '/unlock/[groupId]', params: { groupId: group.id } })
                  : router.push({ pathname: '/group/[id]', params: { id: group.id } })
              }
            >
              <Card style={styles.row}>
                <BudgetRing progress={progress} size={64}>
                  <AppText variant="title">{group.emoji}</AppText>
                </BudgetRing>
                <View style={{ flex: 1, gap: 2 }}>
                  <AppText variant="heading">{group.name}</AppText>
                  <AppText variant="caption" tone="muted">
                    {reached
                      ? daysLeft > 0
                        ? 'Over your planned limit'
                        : 'Limit reached · tap for options'
                      : `${used} of ${group.dailyLimitMin} min · ${group.dailyLimitMin - used} left`}
                  </AppText>
                </View>
              </Card>
            </PressableScale>
          </Animated.View>
        ))
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 6,
    paddingLeft: 6,
    paddingRight: 14,
    borderRadius: 999,
  },
  companion: { borderRadius: 32, overflow: 'hidden', alignSelf: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
});
