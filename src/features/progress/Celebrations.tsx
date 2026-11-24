import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
import { Modal, StyleSheet, View } from 'react-native';
import Animated, { FadeInUp, FadeOutUp, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ACHIEVEMENTS } from '@/domain/gamification/achievements';
import { useAppStore } from '@/stores/app-store';
import { AppText, Button, Card } from '@/ui/components';
import { Confetti } from '@/ui/skia/Confetti';
import { XPRing } from '@/ui/skia/XPRing';
import { radius, space, useTheme } from '@/ui/theme';

import { useProgress } from './useProgress';

const TOAST_MS = 3200;

/**
 * Celebrates each new level once (full-screen confetti) and each new
 * achievement once (a toast), based on what the store says was already seen.
 */
export function Celebrations() {
  const { colors } = useTheme();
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
        <View style={[styles.scrim, { backgroundColor: 'rgba(14,13,36,0.55)' }]}>
          <Animated.View entering={ZoomIn.springify().damping(12)}>
            <Card style={styles.levelCard}>
              <XPRing ratio={1} size={140}>
                <AppText variant="caption" tone="muted">
                  LEVEL
                </AppText>
                <AppText variant="display">{level}</AppText>
              </XPRing>
              <AppText variant="title" align="center">
                Level up!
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
          entering={FadeInUp.springify().damping(14)}
          exiting={FadeOutUp}
          pointerEvents="none"
          style={[styles.toast, { top: insets.top + space.sm }]}
        >
          <View
            style={[
              styles.toastInner,
              { backgroundColor: colors.card, borderColor: colors.accentSoft },
            ]}
          >
            <AppText variant="title">{toast.emoji}</AppText>
            <View style={{ flex: 1 }}>
              <AppText variant="caption" tone="accent">
                ACHIEVEMENT UNLOCKED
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
  scrim: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: space.lg },
  levelCard: { alignItems: 'center', gap: space.md, padding: space.lg, minWidth: 280 },
  toast: { position: 'absolute', left: space.md, right: space.md },
  toastInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.md,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    shadowColor: '#1E1D4A',
    shadowOpacity: 0.15,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
});
