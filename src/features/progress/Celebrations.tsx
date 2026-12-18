import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
import { Modal, ScrollView, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { ACHIEVEMENTS } from '@/domain/gamification/achievements';
import { VISITORS } from '@/domain/life/room';
import { eventsAfter, eventsOn } from '@/domain/life/story/story';
import { WISHES } from '@/domain/life/story/wishes';
import {
  formatCoins,
  formatMinutes,
  goalMilestoneCopy,
  masteryCopy,
  plural,
  promotionCopy,
} from '@/features/life/copy';
import { useLife } from '@/features/life/useLife';
import { useAppStore } from '@/stores/app-store';
import { AppText, Button, Card, Icon } from '@/ui/components';
import { iconFor, icons } from '@/ui/icons';
import { appear } from '@/ui/motion';
import { PixelScene } from '@/ui/pixel/PixelScene';
import { Confetti } from '@/ui/skia/Confetti';
import { radius, space, useTheme } from '@/ui/theme';

import { useProgress } from './useProgress';

/**
 * Payday: the first visit after a day ends shows what John earned for it, how
 * his day went, and any wishes, promotions, hobby levels, visitors and
 * achievements since the last visit (confetti once).
 * Shown once per day, based on the story cursor in the store.
 */
export function Celebrations() {
  const { colors, dark } = useTheme();
  const progress = useProgress();
  const life = useLife();
  const seenStoryDay = useAppStore((s) => s.seenStoryDay);
  const markStorySeen = useAppStore((s) => s.markStorySeen);

  const lastPaid = life.pay.filter((p) => p.final).at(-1);
  const earned = !!lastPaid && (lastPaid.money > 0 || lastPaid.lifePoints > 0);
  const moments = lastPaid
    ? eventsOn(life.story, lastPaid.day).flatMap((e) => (e.kind === 'moment' ? [e] : []))
    : [];
  const unseen = eventsAfter(life.story, seenStoryDay);
  const unlocked = unseen.flatMap((e) =>
    e.kind === 'achievement' ? ACHIEVEMENTS.filter((a) => a.id === e.achievementId) : [],
  );
  const wishes = unseen.flatMap((e) =>
    e.kind === 'wish' ? WISHES.filter((w) => w.id === e.wish).map((w) => ({ e, w })) : [],
  );
  const promotions = unseen.flatMap((e) => (e.kind === 'promotion' ? [e] : []));
  const masteries = unseen.flatMap((e) => (e.kind === 'mastery' ? [e] : []));
  const visitors = unseen.flatMap((e) =>
    e.kind === 'visitor' ? VISITORS.filter((v) => v.id === e.visitor).map((v) => ({ e, v })) : [],
  );
  const goals = unseen.flatMap((e) => (e.kind === 'goal' ? [e] : []));
  const payday =
    !!lastPaid &&
    (seenStoryDay ?? '') < lastPaid.day &&
    (earned ||
      moments.length > 0 ||
      unlocked.length > 0 ||
      wishes.length > 0 ||
      promotions.length > 0 ||
      masteries.length > 0 ||
      goals.length > 0 ||
      visitors.length > 0);
  const paidDay = lastPaid ? progress.summaries.find((s) => s.day === lastPaid.day) : undefined;
  const amounts = [
    lastPaid?.money ? `+${formatCoins(lastPaid.money)} coins` : null,
    lastPaid?.lifePoints ? `+${formatCoins(lastPaid.lifePoints)} Life Points` : null,
  ].filter(Boolean);
  // Only good news in the recap: a slip shows up as a smaller bonus, not as a count here.
  const recap = [
    lastPaid?.workHours ? `${formatMinutes(lastPaid.workHours * 60)} of work` : null,
    paidDay?.urgesResisted ? `${plural(paidDay.urgesResisted, 'urge')} resisted` : null,
    paidDay && paidDay.groups.length > 0 && paidDay.groups.every((g) => !g.reached)
      ? 'free-time limit kept'
      : null,
  ].filter(Boolean);
  const scene =
    moments[0]?.activity ?? (lastPaid?.workHours ? 'working' : (life.hobbies.at(-1) ?? 'reading'));
  const [burst, setBurst] = useState(0);

  useEffect(() => {
    if (!payday) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const t = setTimeout(() => setBurst((b) => b + 1), 0);
    return () => clearTimeout(t);
  }, [payday]);

  return (
    <Modal visible={payday} transparent animationType="fade" statusBarTranslucent>
      <View style={styles.scrim}>
        {/* A catch-up payday can hold more than fits, so the card scrolls. */}
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <Animated.View entering={appear()}>
            {/* On a dark UI the card needs the raised surface to lift off the scrim. */}
            <Card style={[styles.levelCard, dark && { backgroundColor: colors.raised }]}>
              <View style={[styles.payArt, { backgroundColor: colors.surface }]}>
                <PixelScene scene={scene} size={128} />
              </View>
              <AppText variant="label" tone="secondary" align="center">
                {earned ? 'Payday' : "John's day"}
              </AppText>
              {amounts.length ? (
                <AppText variant={amounts.length > 1 ? 'title' : 'display'} align="center">
                  {amounts.join('\n')}
                </AppText>
              ) : null}
              {recap.length ? (
                <AppText variant="caption" tone="secondary" align="center">
                  {recap.join(' · ')}
                </AppText>
              ) : null}
              {moments.map((m) => (
                <AppText key={m.id} variant="body" align="center" style={styles.moment}>
                  {m.text}
                </AppText>
              ))}
              {wishes.map(({ e, w }) => (
                <View key={e.id} style={[styles.section, { borderTopColor: colors.hairline }]}>
                  <AppText variant="caption" tone="muted" align="center">
                    Wish come true
                  </AppText>
                  <View style={styles.achievement}>
                    <View style={[styles.iconTile, { backgroundColor: colors.surface }]}>
                      <Icon name={iconFor(w.id)} size={20} color={colors.accent} />
                    </View>
                    <AppText variant="heading" style={styles.wishText}>
                      {w.want}
                    </AppText>
                  </View>
                  <AppText variant="heading" tone="accent" align="center">
                    +{formatCoins(e.lifePoints)} Life Points
                  </AppText>
                </View>
              ))}
              {promotions.map((e) => {
                const copy = promotionCopy(e.rank);
                return (
                  <View key={e.id} style={[styles.section, { borderTopColor: colors.hairline }]}>
                    <AppText variant="caption" tone="muted" align="center">
                      Promotion
                    </AppText>
                    <View style={styles.achievement}>
                      <View style={[styles.iconTile, { backgroundColor: colors.surface }]}>
                        <Icon name={icons.briefcase} size={20} color={colors.accent} />
                      </View>
                      <AppText variant="heading">{copy.title}</AppText>
                    </View>
                    <AppText variant="heading" tone="accent" align="center">
                      {copy.raise}
                    </AppText>
                  </View>
                );
              })}
              {goals.length ? (
                <View style={[styles.section, { borderTopColor: colors.hairline }]}>
                  <AppText variant="caption" tone="muted" align="center">
                    {goals.length === 1 ? 'Goal milestone' : 'Goal milestones'}
                  </AppText>
                  {goals.map((e) => (
                    <View key={e.id} style={styles.achievement}>
                      <View style={[styles.iconTile, { backgroundColor: colors.surface }]}>
                        <Icon name={iconFor(e.goal)} size={20} color={colors.accent} />
                      </View>
                      <AppText variant="heading" style={styles.wishText}>
                        {goalMilestoneCopy(e.goal, e.milestone)}
                      </AppText>
                    </View>
                  ))}
                </View>
              ) : null}
              {masteries.length ? (
                <View style={[styles.section, { borderTopColor: colors.hairline }]}>
                  <AppText variant="caption" tone="muted" align="center">
                    Getting better
                  </AppText>
                  {masteries.map((e) => (
                    <View key={e.id} style={styles.achievement}>
                      <View style={[styles.iconTile, { backgroundColor: colors.surface }]}>
                        <Icon name={iconFor(e.hobby)} size={20} color={colors.accent} />
                      </View>
                      <AppText variant="heading">{masteryCopy(e.hobby, e.level)}</AppText>
                    </View>
                  ))}
                </View>
              ) : null}
              {visitors.length ? (
                <View style={[styles.section, { borderTopColor: colors.hairline }]}>
                  <AppText variant="caption" tone="muted" align="center">
                    {visitors.length === 1 ? 'A visitor' : 'Visitors'}
                  </AppText>
                  {visitors.map(({ e, v }) => (
                    <View key={e.id} style={styles.achievement}>
                      <View style={[styles.iconTile, { backgroundColor: colors.surface }]}>
                        <Icon name={iconFor(v.id)} size={20} color={colors.accent} />
                      </View>
                      <AppText variant="body" style={styles.wishText}>
                        {v.arrival}
                      </AppText>
                    </View>
                  ))}
                </View>
              ) : null}
              {unlocked.length ? (
                <View style={[styles.section, { borderTopColor: colors.hairline }]}>
                  <AppText variant="caption" tone="muted" align="center">
                    {unlocked.length === 1 ? 'New achievement' : 'New achievements'}
                  </AppText>
                  {unlocked.map((a) => (
                    <View key={a.id} style={styles.achievement}>
                      <View style={[styles.iconTile, { backgroundColor: colors.surface }]}>
                        <Icon name={iconFor(a.id)} size={20} color={colors.accent} />
                      </View>
                      <AppText variant="heading">{a.title}</AppText>
                    </View>
                  ))}
                </View>
              ) : null}
              {earned ? (
                <AppText variant="caption" tone="muted" align="center">
                  {lastPaid.multiplier > 1.001
                    ? `John's pay was boosted ×${lastPaid.multiplier.toFixed(2)} because you stayed off your phone.`
                    : lastPaid.money
                      ? 'John got paid for yesterday. Cut back on distractions to boost tomorrow.'
                      : 'A day off for John, and the Life Points go toward his hobbies.'}
                </AppText>
              ) : null}
              <Button label="Nice" onPress={() => lastPaid && markStorySeen(lastPaid.day)} />
            </Card>
          </Animated.View>
        </ScrollView>
        <Confetti burstKey={burst} />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: { flex: 1, backgroundColor: 'rgba(22,21,19,0.55)' },
  scroll: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: space.lg,
    paddingVertical: space.xl * 2,
  },
  levelCard: { alignItems: 'center', gap: space.sm, padding: space.lg, minWidth: 280 },
  payArt: { borderRadius: radius.md, overflow: 'hidden', marginBottom: space.sm },
  moment: { maxWidth: 280 },
  section: {
    alignSelf: 'stretch',
    gap: space.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: space.sm,
  },
  achievement: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  wishText: { flexShrink: 1, maxWidth: 220 },
  iconTile: {
    width: 40,
    height: 40,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
