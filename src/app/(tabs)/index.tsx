import { useRouter } from 'expo-router';
import ExpoScreenTime from 'expo-screen-time';
import { useEffect } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { nextGoal } from '@/domain/life/shop';
import { baselineDaysLeft, BASELINE_DAYS } from '@/domain/usage/usage';
import {
  blockLine,
  formatCoins,
  formatMinutes,
  MOOD_LABEL,
  roomLabel,
  STATUS,
} from '@/features/life/copy';
import { GoalsCard } from '@/features/life/GoalsCard';
import { SavingsCard } from '@/features/life/SavingsCard';
import { useLife } from '@/features/life/useLife';
import { WishCard } from '@/features/life/WishCard';
import { useTodayUsage } from '@/features/today/useTodayUsage';
import { FEATURES } from '@/screentime/permissions';
import { useAppStore } from '@/stores/app-store';
import { useRuntimeStore } from '@/stores/runtime-store';
import { AppText, Button, Card, Icon, PressableScale, Screen } from '@/ui/components';
import { type IconName, icons } from '@/ui/icons';
import { enter } from '@/ui/motion';
import { visitorSpots } from '@/ui/pixel/room';
import { RoomScene, roomTopColor } from '@/ui/pixel/RoomScene';
import { BudgetRing } from '@/ui/skia/BudgetRing';
import { StreakFlame } from '@/ui/skia/StreakFlame';
import { radius, space, useTheme } from '@/ui/theme';

const CLOCK_TICK_MS = 60_000;

export default function Home() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const groups = useAppStore((s) => s.groups);
  const baselineStartedAt = useAppStore((s) => s.baselineStartedAt);
  const syncError = useRuntimeStore((s) => s.syncError);
  const now = useRuntimeStore((s) => s.now);
  const life = useLife();
  const [usage] = useTodayUsage(groups.slice(0, 1));

  // John's activity follows the clock, so refresh it while the screen is open.
  useEffect(() => {
    const id = setInterval(() => useRuntimeStore.getState().tick(), CLOCK_TICK_MS);
    return () => clearInterval(id);
  }, []);

  const daysLeft = baselineDaysLeft(baselineStartedAt, now);
  const today = life.today;
  const bonusTrimmed = today !== null && today.bonusKept < 1;
  // Wait for the first payday, so the settling-in card stays the focus before it.
  const latest = life.story.findLast((e) => e.kind === 'moment');
  const visitors = visitorSpots({ life: life.room, activity: life.activity }, life.furniture);
  const savings = life.wallet.earnedMoney > 0 ? nextGoal(life.purchases, life.wallet.money) : null;

  return (
    <Screen
      tabBar
      hero={
        <View>
          {/* Pulling down past the top reveals this instead of the page colour. */}
          <View
            style={[
              styles.overscroll,
              { backgroundColor: roomTopColor(life.activity, new Date(now).getHours()) },
            ]}
          />
          <RoomScene
            activity={life.activity}
            furniture={life.furniture}
            hour={new Date(now).getHours()}
            width={width}
            bleed={{ top: insets.top }}
            life={life.room}
            accessibilityLabel={roomLabel(
              life.activity,
              visitors.map((v) => v.id),
              life.room.tree,
              life.room.touches,
            )}
          />
        </View>
      }
    >
      <Animated.View entering={enter()} style={styles.header}>
        <View style={styles.headerText}>
          <AppText variant="title">{STATUS[life.activity]}</AppText>
          <AppText variant="caption" tone="muted">
            {life.activity === 'vacation'
              ? 'Days off · nothing is blocked'
              : blockLine(life.block, life.career.rank.title)}
          </AppText>
        </View>
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel={`${life.streak}-day streak. Open progress`}
          onPress={() => router.push('/progress')}
          style={[styles.streak, { backgroundColor: colors.raised }]}
        >
          <StreakFlame streak={life.streak} size={28} />
          <AppText variant="heading" style={styles.tabular}>
            {life.streak}
          </AppText>
        </PressableScale>
      </Animated.View>

      <Animated.View entering={enter(2)} style={styles.wallet}>
        <Stat icon={icons.coin} label="Money" value={formatCoins(life.wallet.money)} />
        <Stat
          icon={icons.sparkles}
          label="Life points"
          value={formatCoins(life.wallet.lifePoints)}
        />
        <Stat
          icon={icons.heart}
          label={MOOD_LABEL[life.mood]}
          value={`${life.happiness}`}
          accessibilityLabel={`Happiness: ${life.happiness}, ${MOOD_LABEL[life.mood]}. How it works`}
          onPress={() => router.push('/pay')}
        />
      </Animated.View>

      {syncError ? (
        <Card style={{ borderColor: colors.danger }}>
          <AppText variant="heading">Blocking is paused</AppText>
          <AppText variant="caption" tone="secondary">
            {syncError.includes('UNAUTHORIZED')
              ? 'Screen Time access is off, so John has to work with distractions around'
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
            Settling in · day {BASELINE_DAYS - daysLeft + 1} of {BASELINE_DAYS}
          </AppText>
          <AppText variant="caption" tone="secondary">
            John is learning your rhythm. Use your phone as usual; bonuses for cutting back start in{' '}
            {daysLeft} day{daysLeft === 1 ? '' : 's'}.
          </AppText>
        </Card>
      ) : null}

      {life.goals.length > 0 ? (
        <Animated.View entering={enter(3)}>
          <GoalsCard goals={life.goals} settling={daysLeft > 0} />
        </Animated.View>
      ) : null}

      {today ? (
        <Animated.View entering={enter(3)}>
          <Card style={styles.pay}>
            <View style={styles.payRow}>
              <View style={styles.payText}>
                <AppText variant="label" tone="secondary">
                  Today&apos;s pay so far
                </AppText>
                <AppText variant="display">{formatCoins(today.money)}</AppText>
              </View>
              <PressableScale
                accessibilityRole="button"
                accessibilityLabel={`Pay multiplier ×${today.multiplier.toFixed(2)}. How it works`}
                onPress={() => router.push('/pay')}
                style={[styles.multiplier, { backgroundColor: colors.raised }]}
              >
                <AppText variant="heading" tone="accent" style={styles.tabular}>
                  ×{today.multiplier.toFixed(2)}
                </AppText>
                <Icon name={icons.info} size={14} color={colors.inkMuted} />
              </PressableScale>
            </View>
            <AppText variant="caption" tone="muted">
              {today.workHours > 0
                ? `${formatMinutes(today.workHours * 60)} of work · paid when the day ends`
                : 'No work today. John is off.'}
              {bonusTrimmed ? ' · unlocks trimmed today’s bonus' : ''}
            </AppText>
          </Card>
        </Animated.View>
      ) : null}

      {savings ? (
        <Animated.View entering={enter(4)}>
          <SavingsCard goal={savings} money={life.wallet.money} />
        </Animated.View>
      ) : null}

      {life.wish ? (
        <Animated.View entering={enter(5)}>
          <WishCard status={life.wish} />
        </Animated.View>
      ) : null}

      <Animated.View entering={enter(6)}>
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel={`John's diary. ${latest?.text ?? 'No entries yet'}`}
          pressedScale={0.98}
          onPress={() => router.push('/diary')}
        >
          <Card style={styles.diary}>
            <View style={[styles.diaryIcon, { backgroundColor: colors.raised }]}>
              <Icon name={icons.book} size={20} color={colors.accent} />
            </View>
            <View style={styles.payText}>
              <AppText variant="heading">John&apos;s diary</AppText>
              <AppText variant="caption" tone="muted" numberOfLines={1}>
                {latest?.text ?? 'His first entry comes when today ends.'}
              </AppText>
            </View>
            <Icon name={icons.chevron} size={14} color={colors.inkMuted} />
          </Card>
        </PressableScale>
      </Animated.View>

      {usage ? (
        <Animated.View entering={enter(7)}>
          <PressableScale
            accessibilityRole="button"
            accessibilityLabel={`Free screen time, ${usage.used} of ${usage.group.dailyLimitMin} minutes used`}
            pressedScale={0.98}
            onPress={() =>
              usage.reached
                ? router.push({
                    pathname: '/unlock/[groupId]',
                    params: { groupId: usage.group.id },
                  })
                : router.push('/day')
            }
          >
            <Card style={styles.budget}>
              <BudgetRing progress={usage.progress} size={56} stroke={6} />
              <View style={styles.payText}>
                <AppText variant="heading">Free screen time</AppText>
                <AppText variant="caption" tone="muted" style={styles.tabular}>
                  {usage.reached
                    ? daysLeft > 0
                      ? 'Over your planned limit'
                      : 'Used up · tap for options'
                    : `${usage.used} of ${usage.group.dailyLimitMin} min · ${usage.group.dailyLimitMin - usage.used} left`}
                </AppText>
              </View>
            </Card>
          </PressableScale>
        </Animated.View>
      ) : (
        <Card>
          <AppText variant="body" tone="secondary">
            Pick the apps that pull you away, and John gets to work.
          </AppText>
          <Button label="Choose distracting apps" onPress={() => router.push('/group/new')} />
        </Card>
      )}
    </Screen>
  );
}

function Stat({
  icon,
  label,
  value,
  accessibilityLabel,
  onPress,
}: {
  icon: IconName;
  label: string;
  value: string;
  accessibilityLabel?: string;
  onPress?: () => void;
}) {
  const { colors } = useTheme();
  const style = [styles.stat, { backgroundColor: colors.card, borderColor: colors.hairline }];
  const content = (
    <>
      <Icon name={icon} size={18} color={colors.accent} />
      <AppText variant="heading" style={styles.tabular}>
        {value}
      </AppText>
      <AppText variant="caption" tone="muted">
        {label}
      </AppText>
    </>
  );
  if (onPress) {
    return (
      <PressableScale
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? `${label}: ${value}`}
        pressedScale={0.96}
        onPress={onPress}
        style={[style, styles.statPress]}
      >
        {content}
      </PressableScale>
    );
  }
  return (
    <View style={style} accessible accessibilityLabel={accessibilityLabel ?? `${label}: ${value}`}>
      {content}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  headerText: { flex: 1, gap: 2 },
  streak: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    paddingVertical: space.sm,
    paddingHorizontal: 12,
    borderRadius: radius.md,
  },
  tabular: { fontVariant: ['tabular-nums'] },
  overscroll: { position: 'absolute', left: 0, right: 0, bottom: '100%', height: 1000 },
  wallet: { flexDirection: 'row', gap: space.sm },
  stat: {
    flex: 1,
    gap: 2,
    padding: 12,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
  },
  pay: { gap: space.sm },
  payRow: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  payText: { flex: 1, gap: 2 },
  multiplier: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  statPress: { flex: 1 },
  budget: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  diary: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  diaryIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
