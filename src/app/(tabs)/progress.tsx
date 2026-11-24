import { useRouter } from 'expo-router';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { ACHIEVEMENTS } from '@/domain/gamification/achievements';
import { useProgress } from '@/features/progress/useProgress';
import { AppText, Card, Icon, PressableScale, Screen } from '@/ui/components';
import { iconFor, icons } from '@/ui/icons';
import { enter } from '@/ui/motion';
import { StreakFlame } from '@/ui/skia/StreakFlame';
import { WeekChart } from '@/ui/skia/WeekChart';
import { XPRing } from '@/ui/skia/XPRing';
import { radius, space, useTheme } from '@/ui/theme';

const WEEKDAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const GRID_COLUMNS = 3;

function formatSaved(min: number): string {
  if (min < 60) return `${min} min`;
  return `${Math.floor(min / 60)} h ${min % 60} min`;
}

export default function ProgressScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { colors } = useTheme();
  const p = useProgress();
  const week = p.summaries.slice(-7).map((s) => ({
    label: WEEKDAY[new Date(s.start).getDay()],
    minutes: s.totalUsed,
    success: s.final ? s.success : null,
  }));
  const challenge = p.challenge;
  const badgeWidth = (width - space.md * 2 - space.sm * (GRID_COLUMNS - 1)) / GRID_COLUMNS;

  return (
    <Screen padTop tabBar>
      <AppText variant="title">Progress</AppText>

      <Animated.View entering={enter()}>
        <Card style={styles.hero}>
          <XPRing ratio={p.level.ratio} size={96} stroke={8}>
            <AppText variant="caption" tone="muted">
              Level
            </AppText>
            <AppText variant="title">{p.level.level}</AppText>
          </XPRing>
          <View style={styles.heroStats}>
            <View style={styles.tight}>
              <AppText variant="heading" style={styles.tabular}>
                {p.xp} XP
              </AppText>
              <AppText variant="caption" tone="muted" style={styles.tabular}>
                {p.level.needed - p.level.into} XP to level {p.level.level + 1}
              </AppText>
            </View>
            <View style={styles.streakRow}>
              <StreakFlame streak={p.streak.current} size={28} />
              <View style={styles.tight}>
                <AppText variant="heading" style={styles.tabular}>
                  {p.streak.current}-day streak
                </AppText>
                <AppText variant="caption" tone="muted" style={styles.tabular}>
                  Best {p.streak.best} · {p.streak.freezes} freeze
                  {p.streak.freezes === 1 ? '' : 's'}
                </AppText>
              </View>
            </View>
          </View>
        </Card>
      </Animated.View>

      <Animated.View entering={enter(1)}>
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
      </Animated.View>

      <Animated.View entering={enter(2)}>
        <Card>
          <AppText variant="label" tone="secondary">
            Last 7 days
          </AppText>
          <WeekChart days={week} baseline={p.baseline} width={width - space.md * 4 - 2} />
          {p.minutesSaved > 0 ? (
            <View style={[styles.saved, { borderTopColor: colors.hairline }]}>
              <AppText variant="title" tone="accent">
                {formatSaved(p.minutesSaved)}
              </AppText>
              <AppText variant="caption" tone="muted">
                reclaimed since your baseline week
              </AppText>
            </View>
          ) : null}
        </Card>
      </Animated.View>

      {challenge ? (
        <Animated.View entering={enter(3)}>
          <Card style={styles.challenge}>
            <AppText variant="label" tone="secondary">
              This week&apos;s challenge
            </AppText>
            <View style={styles.challengeRow}>
              <View style={[styles.iconTile, { backgroundColor: colors.raised }]}>
                <Icon name={iconFor(challenge.def.id)} size={20} color={colors.inkSecondary} />
              </View>
              <View style={[styles.flex, styles.tight]}>
                <AppText variant="heading">{challenge.def.title}</AppText>
                <AppText variant="caption" tone="muted">
                  {challenge.def.description}
                </AppText>
              </View>
            </View>
            <View style={[styles.track, { backgroundColor: colors.raised }]}>
              <View
                style={[
                  styles.fill,
                  {
                    backgroundColor: challenge.done ? colors.success : colors.accent,
                    width: `${(challenge.progress / challenge.def.target) * 100}%`,
                  },
                ]}
              />
            </View>
            <AppText
              variant="caption"
              tone={challenge.done ? 'accent' : 'muted'}
              style={styles.tabular}
            >
              {challenge.done
                ? `Done · +${challenge.def.reward} XP`
                : `${challenge.progress} of ${challenge.def.target} · +${challenge.def.reward} XP`}
            </AppText>
          </Card>
        </Animated.View>
      ) : null}

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <AppText variant="label" tone="secondary">
            Achievements
          </AppText>
          <AppText variant="caption" tone="muted" style={styles.tabular}>
            {p.achievements.length} of {ACHIEVEMENTS.length}
          </AppText>
        </View>
        <View style={styles.grid}>
          {ACHIEVEMENTS.map((a, i) => {
            const unlocked = p.achievements.includes(a.id);
            return (
              <Animated.View key={a.id} entering={enter(4 + i)} style={{ width: badgeWidth }}>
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
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  tight: { gap: 2 },
  tabular: { fontVariant: ['tabular-nums'] },
  hero: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  heroStats: { flex: 1, gap: 12 },
  streakRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  saved: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 12,
    marginTop: space.xs,
    gap: 2,
  },
  review: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  challenge: { gap: 12 },
  challengeRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconTile: {
    width: 44,
    height: 44,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  track: { height: 8, borderRadius: 4, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 4 },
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
