import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
import { Modal, StyleSheet, View } from 'react-native';
import Animated, { FadeInUp, FadeOutUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ACHIEVEMENTS } from '@/domain/gamification/achievements';
import { useAppStore } from '@/stores/app-store';
import { AppText, Button, Card, Icon } from '@/ui/components';
import { iconFor } from '@/ui/icons';
import { appear } from '@/ui/motion';
import { Confetti } from '@/ui/skia/Confetti';
import { XPRing } from '@/ui/skia/XPRing';
import { durations, ease, radius, space, useTheme } from '@/ui/theme';

import { useProgress } from './useProgress';

const TOAST_MS = 3200;

/**
 * Celebrates each new level once (full-screen confetti) and each new
 * achievement once (a toast), based on what the store says was already seen.
 */
export function Celebrations() {
  const { colors, dark } = useTheme();
  const insets = useSafeAreaInsets();
  const progress = useProgress();
  const seenLevel = useAppStore((s) => s.seenLevel);
  const seenAchievements = useAppStore((s) => s.seenAchievements);
  const markLevelSeen = useAppStore((s) => s.markLevelSeen);
  const markAchievementsSeen = useAppStore((s) => s.markAchievementsSeen);

  const level = progress.level.level;
  const levelUp = level > seenLevel;
  const fresh = progress.achievements.filter((id) => !seenAchievements.includes(id));
  const toast = !levelUp ? ACHIEVEMENTS.find((a) => a.id === fresh[0]) : undefined;
  const [burst, setBurst] = useState(0);

  useEffect(() => {
    if (!levelUp) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const t = setTimeout(() => setBurst((b) => b + 1), 0);
    return () => clearTimeout(t);
  }, [levelUp, level]);

  useEffect(() => {
    if (!toast) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const t = setTimeout(() => markAchievementsSeen([toast.id]), TOAST_MS);
    return () => clearTimeout(t);
  }, [toast, markAchievementsSeen]);

  return (
    <>
      <Modal visible={levelUp} transparent animationType="fade" statusBarTranslucent>
        <View style={styles.scrim}>
          <Animated.View entering={appear()}>
            {/* On a dark UI the card needs the raised surface to lift off the scrim. */}
            <Card style={[styles.levelCard, dark && { backgroundColor: colors.raised }]}>
              <XPRing ratio={1} size={128} stroke={8}>
                <AppText variant="display">{level}</AppText>
              </XPRing>
              <AppText variant="title" align="center">
                Level {level}
              </AppText>
              <AppText variant="body" tone="muted" align="center">
                Every minute you take back makes your companion stronger.
              </AppText>
              <Button label="Nice" onPress={() => markLevelSeen(level)} />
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
  levelCard: { alignItems: 'center', gap: space.md, padding: space.lg, minWidth: 280 },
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
