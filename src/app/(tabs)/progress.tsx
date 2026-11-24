import { useRouter } from 'expo-router';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { ACHIEVEMENTS } from '@/domain/gamification/achievements';
import { useProgress } from '@/features/progress/useProgress';
import { AppText, Card, PressableScale, Screen } from '@/ui/components';
import { StreakFlame } from '@/ui/skia/StreakFlame';
import { WeekChart } from '@/ui/skia/WeekChart';
import { XPRing } from '@/ui/skia/XPRing';
import { radius, space, useTheme } from '@/ui/theme';

const WEEKDAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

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

  return (
    <Screen padTop tabBar>
      <AppText variant="title">Progress</AppText>

      <Animated.View entering={FadeInDown.springify().damping(16)}>
        <Card style={styles.hero}>
          <XPRing ratio={p.level.ratio} size={112}>
            <AppText variant="caption" tone="muted">
              LEVEL
            </AppText>
            <AppText variant="title">{p.level.level}</AppText>
          </XPRing>
          <View style={styles.heroStats}>
            <AppText variant="heading">{p.xp} XP</AppText>
            <AppText variant="caption" tone="muted">
              {p.level.needed - p.level.into} XP to level {p.level.level + 1}
            </AppText>
            <View style={styles.streakRow}>
              <StreakFlame streak={p.streak.current} size={40} />
              <View>
                <AppText variant="heading">{p.streak.current}-day streak</AppText>
                <AppText variant="caption" tone="muted">
                  Best {p.streak.best} · {p.streak.freezes} freeze
                  {p.streak.freezes === 1 ? '' : 's'}
                </AppText>
              </View>
            </View>
          </View>
        </Card>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(30).springify().damping(16)}>
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel="Open your week in review"
          pressedScale={0.98}
          onPress={() => router.push('/reflection')}
          style={[styles.review, { backgroundColor: colors.accent }]}
        >
          <AppText variant="title">✨</AppText>
          <View style={{ flex: 1 }}>
            <AppText variant="heading" tone="inverse">
              Your week in review
            </AppText>
            <AppText variant="caption" tone="inverse">
              A quick look back, story style
            </AppText>
          </View>
          <AppText variant="title" tone="inverse">
            ›
          </AppText>
        </PressableScale>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(60).springify().damping(16)}>
        <Card>
          <AppText variant="caption" tone="muted">
            LAST 7 DAYS
          </AppText>
          <WeekChart days={week} baseline={p.baseline} width={width - space.md * 4} />
          {p.minutesSaved > 0 ? (
            <AppText variant="caption" tone="accent">
              {formatSaved(p.minutesSaved)} reclaimed since your baseline week
            </AppText>
          ) : null}
        </Card>
      </Animated.View>

      {challenge ? (
        <Animated.View entering={FadeInDown.delay(120).springify().damping(16)}>
          <Card>
            <AppText variant="caption" tone="muted">
              THIS WEEK&apos;S CHALLENGE
            </AppText>
            <View style={styles.challengeRow}>
              <AppText variant="display">{challenge.def.emoji}</AppText>
              <View style={{ flex: 1, gap: 2 }}>
                <AppText variant="heading">{challenge.def.title}</AppText>
                <AppText variant="caption" tone="muted">
                  {challenge.def.description}
                </AppText>
              </View>
            </View>
            <View style={[styles.track, { backgroundColor: colors.surface }]}>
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
            <AppText variant="caption" tone={challenge.done ? 'accent' : 'muted'}>
              {challenge.done
                ? `Done! +${challenge.def.reward} XP`
                : `${challenge.progress} of ${challenge.def.target} · +${challenge.def.reward} XP`}
            </AppText>
          </Card>
        </Animated.View>
      ) : null}

      <AppText variant="caption" tone="muted">
        ACHIEVEMENTS · {p.achievements.length} of {ACHIEVEMENTS.length}
      </AppText>
      <View style={styles.grid}>
        {ACHIEVEMENTS.map((a, i) => {
          const unlocked = p.achievements.includes(a.id);
          return (
            <Animated.View
              key={a.id}
              entering={FadeInDown.delay(160 + i * 30)
                .springify()
                .damping(16)}
              style={styles.badgeSlot}
            >
              {/* Opacity lives on an inner view: the entering animation owns the outer one. */}
              <View
                style={[
                  styles.badge,
                  { backgroundColor: colors.card, opacity: unlocked ? 1 : 0.4 },
                ]}
                accessible
                accessibilityLabel={`${a.title}, ${unlocked ? 'unlocked' : 'locked'}. ${a.description}`}
              >
                <AppText variant="title">{unlocked ? a.emoji : '🔒'}</AppText>
                <AppText variant="caption" align="center" numberOfLines={2}>
                  {a.title}
                </AppText>
              </View>
            </Animated.View>
          );
        })}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  review: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.md,
    borderRadius: radius.lg,
  },
  heroStats: { flex: 1, gap: 4 },
  streakRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm, marginTop: space.sm },
  challengeRow: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  track: { height: 10, borderRadius: radius.pill, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: radius.pill },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  badgeSlot: { width: '31.5%' },
  badge: {
    aspectRatio: 1,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    padding: space.sm,
    gap: 4,
  },
});
