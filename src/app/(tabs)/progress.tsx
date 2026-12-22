import { useRouter } from 'expo-router';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { ACHIEVEMENTS } from '@/domain/gamification/achievements';
import { rollingBaseline, weeklyReclaimed } from '@/domain/life/baseline';
import { LimitStepper } from '@/features/groups/LimitStepper';
import { formatCoins, formatMinutes } from '@/features/life/copy';
import { useLife } from '@/features/life/useLife';
import { LifeSkillsCard } from '@/features/progress/LifeSkillsCard';
import { ShareResultsCard } from '@/features/progress/ShareResultsCard';
import { useProgress } from '@/features/progress/useProgress';
import { useAppStore } from '@/stores/app-store';
import { AppText, Button, Card, Icon, PressableScale, Screen } from '@/ui/components';
import { iconFor, icons } from '@/ui/icons';
import { enter } from '@/ui/motion';
import { StreakFlame } from '@/ui/skia/StreakFlame';
import { WeekChart } from '@/ui/skia/WeekChart';
import { radius, space, useTheme } from '@/ui/theme';

const WEEKDAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const GRID_COLUMNS = 3;
const DEFAULT_GOAL_MIN = 60;

export default function ProgressScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { colors } = useTheme();
  const p = useProgress();
  const life = useLife();
  const goal = useAppStore((s) => s.goalMinutes);
  const setGoal = useAppStore((s) => s.setGoalMinutes);
  const rolling = rollingBaseline(p.summaries);
  const reclaimed = weeklyReclaimed(p.summaries, p.baseline);
  // The real change, uncapped (the payout multiplier caps at 50%).
  const better =
    rolling === null || !p.baseline ? 0 : Math.max(0, (p.baseline - rolling) / p.baseline);
  const weekPay = life.pay
    .filter((d) => d.final)
    .slice(-7)
    .reduce((sum, d) => sum + d.money, 0);
  const unlockedIds = new Set(
    life.story.flatMap((e) => (e.kind === 'achievement' ? [e.achievementId] : [])),
  );
  const week = p.summaries.slice(-7).map((s) => ({
    label: WEEKDAY[new Date(s.start).getDay()],
    minutes: s.totalUsed,
    success: s.final ? s.success : null,
  }));
  const badgeWidth = (width - space.md * 2 - space.sm * (GRID_COLUMNS - 1)) / GRID_COLUMNS;

  return (
    <Screen padTop tabBar>
      <AppText variant="title">Progress</AppText>

      <Animated.View entering={enter()}>
        <Card style={styles.hero}>
          <AppText variant="label" tone="secondary">
            Time reclaimed this week
          </AppText>
          <AppText variant="display" tone="accent">
            {formatMinutes(reclaimed)}
          </AppText>
          <View style={[styles.compare, { borderTopColor: colors.hairline }]}>
            <Figure label="Before" value={p.baseline === null ? '—' : formatMinutes(p.baseline)} />
            <Figure label="Last 4 weeks" value={rolling === null ? '—' : formatMinutes(rolling)} />
            <Figure
              label="Better"
              value={rolling === null ? '—' : `${Math.round(better * 100)}%`}
            />
          </View>
          <AppText variant="caption" tone="muted">
            Distracting apps, average per day. “Before” is your settling-in week.
          </AppText>
        </Card>
      </Animated.View>

      <Animated.View entering={enter(1)}>
        <Card style={styles.streak}>
          <StreakFlame streak={p.streak.current} size={36} />
          <View style={[styles.flex, styles.tight]}>
            <AppText variant="heading" style={styles.tabular}>
              {p.streak.current}-day streak
            </AppText>
            <AppText variant="caption" tone="muted" style={styles.tabular}>
              Best {p.streak.best} · {p.streak.freezes} freeze{p.streak.freezes === 1 ? '' : 's'} ·
              John earned {formatCoins(weekPay)} this week
            </AppText>
          </View>
        </Card>
      </Animated.View>

      <Animated.View entering={enter(2)}>
        <LifeSkillsCard career={life.career} mastery={life.mastery} />
      </Animated.View>

      <Animated.View entering={enter(3)}>
        <Card style={styles.goal}>
          <AppText variant="label" tone="secondary">
            Your goal
          </AppText>
          {goal === null ? (
            <>
              <AppText variant="body" tone="secondary">
                Set how much distracting time a day feels healthy. At or under it, John keeps his
                full bonus, so holding a good habit pays as well as building it.
              </AppText>
              <Button
                variant="secondary"
                label="Set a goal"
                onPress={() => setGoal(DEFAULT_GOAL_MIN)}
              />
            </>
          ) : (
            <>
              <LimitStepper value={goal} onChange={setGoal} />
              <AppText variant="caption" tone="muted">
                At or under this, John&apos;s improvement bonus stays at its maximum.
              </AppText>
            </>
          )}
        </Card>
      </Animated.View>

      <Animated.View entering={enter(4)} style={styles.links}>
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel="Open your week in review"
          pressedScale={0.98}
          onPress={() => router.push('/reflection')}
        >
          <Card style={styles.review}>
            <View style={styles.flex}>
              <AppText variant="heading">Your week in review</AppText>
              <AppText variant="caption" tone="muted">
                A quick look back, story style
              </AppText>
            </View>
            <Icon name={icons.chevron} />
          </Card>
        </PressableScale>
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel="Open John's album"
          pressedScale={0.98}
          onPress={() => router.push('/album')}
        >
          <Card style={styles.review}>
            <View style={styles.flex}>
              <AppText variant="heading">John&apos;s album</AppText>
              <AppText variant="caption" tone="muted">
                A photo for every goal milestone, visitor, promotion and hobby level
              </AppText>
            </View>
            <Icon name={icons.chevron} />
          </Card>
        </PressableScale>
      </Animated.View>

      <Animated.View entering={enter(5)}>
        <Card>
          <AppText variant="label" tone="secondary">
            Last 7 days
          </AppText>
          <WeekChart days={week} baseline={p.baseline} width={width - space.md * 4 - 2} />
        </Card>
      </Animated.View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <AppText variant="label" tone="secondary">
            Achievements
          </AppText>
          <AppText variant="caption" tone="muted" style={styles.tabular}>
            {unlockedIds.size} of {ACHIEVEMENTS.length}
          </AppText>
        </View>
        <View style={styles.grid}>
          {ACHIEVEMENTS.map((a, i) => {
            const unlocked = unlockedIds.has(a.id);
            return (
              <Animated.View key={a.id} entering={enter(5 + i)} style={{ width: badgeWidth }}>
                {/* Opacity lives on an inner view: the entering animation owns the outer one. */}
                <View
                  style={[
                    styles.badge,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.hairline,
                      opacity: unlocked ? 1 : 0.5,
                    },
                  ]}
                  accessible
                  accessibilityLabel={`${a.title}, ${unlocked ? 'unlocked' : 'locked'}. ${a.description}`}
                >
                  <Icon
                    name={unlocked ? iconFor(a.id) : icons.lock}
                    size={24}
                    color={unlocked ? colors.accent : colors.inkMuted}
                  />
                  <AppText
                    variant="caption"
                    tone={unlocked ? 'default' : 'muted'}
                    align="center"
                    numberOfLines={2}
                  >
                    {a.title}
                  </AppText>
                </View>
              </Animated.View>
            );
          })}
        </View>
      </View>

      <ShareResultsCard progress={p} />
    </Screen>
  );
}

function Figure({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.figure}>
      <AppText variant="heading" style={styles.tabular}>
        {value}
      </AppText>
      <AppText variant="caption" tone="muted">
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  tight: { gap: 2 },
  tabular: { fontVariant: ['tabular-nums'] },
  hero: { gap: space.xs },
  compare: {
    flexDirection: 'row',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 12,
    marginTop: space.xs,
  },
  figure: { flex: 1, gap: 2 },
  streak: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  goal: { gap: space.sm },
  review: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  links: { gap: space.sm },
  section: { gap: space.sm, marginTop: space.sm },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  badge: {
    aspectRatio: 1,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: space.sm,
    gap: space.sm,
  },
});
