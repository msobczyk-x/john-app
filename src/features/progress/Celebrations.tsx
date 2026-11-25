import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
import { Modal, StyleSheet, View } from 'react-native';
import Animated, { FadeInUp, FadeOutUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ACHIEVEMENTS } from '@/domain/gamification/achievements';
import { formatCoins, formatMinutes, plural } from '@/features/life/copy';
import { useLife } from '@/features/life/useLife';
import { useAppStore } from '@/stores/app-store';
import { AppText, Button, Card, Icon } from '@/ui/components';
import { iconFor } from '@/ui/icons';
import { appear } from '@/ui/motion';
import { PixelScene } from '@/ui/pixel/PixelScene';
import { Confetti } from '@/ui/skia/Confetti';
import { durations, ease, radius, space, useTheme } from '@/ui/theme';

import { useProgress } from './useProgress';

const TOAST_MS = 3200;

/**
 * Payday: the first visit after a day ends shows what John earned for it
 * (confetti once). New achievements get a toast. Both are shown once, based
 * on what the store says was already seen.
 */
export function Celebrations() {
  const { colors, dark } = useTheme();
  const insets = useSafeAreaInsets();
  const progress = useProgress();
  const life = useLife();
  const seenPayday = useAppStore((s) => s.seenPayday);
  const seenAchievements = useAppStore((s) => s.seenAchievements);
  const markPaydaySeen = useAppStore((s) => s.markPaydaySeen);
  const markAchievementsSeen = useAppStore((s) => s.markAchievementsSeen);

  const lastPaid = life.pay.filter((p) => p.final).at(-1);
  const earned = !!lastPaid && (lastPaid.money > 0 || lastPaid.lifePoints > 0);
  const payday = earned && (seenPayday ?? '') < lastPaid.day;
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
  const scene = lastPaid?.workHours ? 'working' : (life.hobbies.at(-1) ?? 'reading');
  const fresh = progress.achievements.filter((id) => !seenAchievements.includes(id));
  const toast = !payday ? ACHIEVEMENTS.find((a) => a.id === fresh[0]) : undefined;
  const [burst, setBurst] = useState(0);

  useEffect(() => {
    if (!payday) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const t = setTimeout(() => setBurst((b) => b + 1), 0);
    return () => clearTimeout(t);
  }, [payday]);

  useEffect(() => {
    if (!toast) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const t = setTimeout(() => markAchievementsSeen([toast.id]), TOAST_MS);
    return () => clearTimeout(t);
  }, [toast, markAchievementsSeen]);

  return (
    <>
      <Modal visible={payday} transparent animationType="fade" statusBarTranslucent>
        <View style={styles.scrim}>
          <Animated.View entering={appear()}>
            {/* On a dark UI the card needs the raised surface to lift off the scrim. */}
            <Card style={[styles.levelCard, dark && { backgroundColor: colors.raised }]}>
              <View style={[styles.payArt, { backgroundColor: colors.surface }]}>
                <PixelScene scene={scene} size={128} />
              </View>
              <AppText variant="label" tone="secondary" align="center">
                Payday
              </AppText>
              <AppText variant={amounts.length > 1 ? 'title' : 'display'} align="center">
                {amounts.join('\n')}
              </AppText>
              {recap.length ? (
                <AppText variant="caption" tone="secondary" align="center">
                  {recap.join(' · ')}
                </AppText>
              ) : null}
              <AppText variant="body" tone="muted" align="center">
                {lastPaid && lastPaid.multiplier > 1.001
                  ? `John's pay was boosted ×${lastPaid.multiplier.toFixed(2)} because you stayed off your phone.`
                  : lastPaid?.money
                    ? 'John got paid for yesterday. Cut back on distractions to boost tomorrow.'
                    : 'A day off for John, and the Life Points go toward his hobbies.'}
              </AppText>
              <Button label="Nice" onPress={() => lastPaid && markPaydaySeen(lastPaid.day)} />
            </Card>
          </Animated.View>
          <Confetti burstKey={burst} />
        </View>
      </Modal>

      {toast ? (
        <Animated.View
          key={toast.id}
          entering={FadeInUp.duration(durations.enter).easing(ease)}
          exiting={FadeOutUp}
          pointerEvents="none"
          style={[styles.toast, { top: insets.top + space.sm }]}
        >
          <View
            style={[
              styles.toastInner,
              { backgroundColor: colors.card, borderColor: colors.hairline },
            ]}
          >
            <View style={[styles.iconTile, { backgroundColor: colors.raised }]}>
              <Icon name={iconFor(toast.id)} size={20} color={colors.accent} />
            </View>
            <View style={{ flex: 1 }}>
              <AppText variant="caption" tone="muted">
                New achievement
              </AppText>
              <AppText variant="heading">{toast.title}</AppText>
            </View>
          </View>
        </Animated.View>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  scrim: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: space.lg,
    backgroundColor: 'rgba(22,21,19,0.55)',
  },
  levelCard: { alignItems: 'center', gap: space.sm, padding: space.lg, minWidth: 280 },
  payArt: { borderRadius: radius.md, overflow: 'hidden', marginBottom: space.sm },
  toast: { position: 'absolute', left: space.md, right: space.md },
  toastInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: radius.lg,
    borderWidth: 1,
    shadowColor: '#000000',
    shadowOpacity: 0.06,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
  iconTile: {
    width: 40,
    height: 40,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
