import { useRouter } from 'expo-router';
import ExpoScreenTime from 'expo-screen-time';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { LinearTransition } from 'react-native-reanimated';

import { moodFromBudgets } from '@/domain/companion/mood';
import { baselineDaysLeft, BASELINE_DAYS } from '@/domain/usage/usage';
import { useProgress } from '@/features/progress/useProgress';
import { useTodayUsage } from '@/features/today/useTodayUsage';
import { FEATURES } from '@/screentime/permissions';
import { useAppStore } from '@/stores/app-store';
import { useRuntimeStore } from '@/stores/runtime-store';
import { AppText, Button, Card, PressableScale, Screen } from '@/ui/components';
import { enter } from '@/ui/motion';
import { BudgetRing } from '@/ui/skia/BudgetRing';
import { Companion } from '@/ui/skia/companion';
import { StreakFlame } from '@/ui/skia/StreakFlame';
import { radius, space, useTheme } from '@/ui/theme';

function formatDay(ts: number): string {
  return new Date(ts).toLocaleDateString(undefined, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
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
    happy: `${name} is thriving`,
    neutral: `${name} is a little worried about your budget`,
    sleepy: `${name} is napping until tomorrow`,
  }[mood];

  return (
    <Screen padTop tabBar>
      <Animated.View entering={enter()} style={styles.header}>
        <View style={styles.headerText}>
          <AppText variant="title">Today</AppText>
          <AppText variant="caption" tone="muted">
            {formatDay(now)}
          </AppText>
        </View>
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel={`Level ${progress.level.level}, ${progress.streak.current}-day streak. Open progress`}
          onPress={() => router.push('/progress')}
          style={[styles.chip, { backgroundColor: colors.raised }]}
        >
          <StreakFlame streak={progress.streak.current} size={28} />
          <View>
            <AppText variant="heading" style={styles.tabular}>
              {progress.streak.current}
            </AppText>
            <AppText variant="caption" tone="muted">
              Level {progress.level.level}
            </AppText>
          </View>
        </PressableScale>
      </Animated.View>

      <View style={styles.companionBlock}>
        <View style={styles.companion}>
          <Companion
            size={Math.min(width - space.md * 2, 300)}
            mood={mood}
            health={progress.health}
            stage={progress.stage}
            accessories={progress.accessories}
            plants={progress.plants}
            hour={new Date(now).getHours()}
          />
        </View>
        <AppText variant="body" tone="secondary" align="center">
          {moodLine}
        </AppText>
      </View>

      {syncError ? (
        <Card style={{ borderColor: colors.danger }}>
          <AppText variant="heading">Limits are paused</AppText>
          <AppText variant="caption" tone="secondary">
            {syncError.includes('UNAUTHORIZED')
              ? 'Screen Time access is off, so nothing can be blocked'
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
          <AppText variant="caption" tone="secondary">
            Use your phone as usual. Limits switch on in {daysLeft} day{daysLeft === 1 ? '' : 's'},
            once we know what normal looks like for you.
          </AppText>
        </Card>
      ) : null}

      <View style={styles.section}>
        <AppText variant="label" tone="secondary">
          Daily budgets
        </AppText>
        {usage.length === 0 ? (
          <Card>
            <AppText variant="body" tone="secondary">
              No limits yet
            </AppText>
            <Button label="Add a limit" onPress={() => router.push('/group/new')} />
          </Card>
        ) : (
          usage.map(({ group, used, progress, reached }, i) => (
            <Animated.View key={group.id} entering={enter(i + 1)} layout={LinearTransition}>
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
                  <BudgetRing progress={progress} size={56} stroke={6}>
                    <AppText variant="heading" style={styles.emoji}>
                      {group.emoji}
                    </AppText>
                  </BudgetRing>
                  <View style={styles.rowText}>
                    <AppText variant="heading">{group.name}</AppText>
                    <AppText variant="caption" tone="muted" style={styles.tabular}>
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
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  headerText: { flex: 1, gap: 2 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingVertical: space.sm,
    paddingHorizontal: 12,
    borderRadius: radius.md,
  },
  tabular: { fontVariant: ['tabular-nums'] },
  companionBlock: { gap: 12, marginVertical: space.sm },
  companion: { borderRadius: 24, overflow: 'hidden', alignSelf: 'center' },
  section: { gap: space.sm, marginTop: space.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowText: { flex: 1, gap: 2 },
  emoji: { fontSize: 22, lineHeight: 28 },
});
