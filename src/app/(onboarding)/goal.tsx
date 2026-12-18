import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import type { GoalId } from '@/domain/life/goals';
import { useAppStore } from '@/stores/app-store';
import { AppText, Button, Icon, PressableScale, Screen } from '@/ui/components';
import type { IconName } from '@/ui/icons';
import { enter } from '@/ui/motion';
import { fieldStyle, radius, space, useTheme } from '@/ui/theme';

const GOALS: { goal: GoalId; icon: IconName; title: string; body: string }[] = [
  {
    goal: 'scroll-less',
    icon: { ios: 'wind', android: 'air' },
    title: 'Stop doom-scrolling',
    body: 'Break the endless feed loop',
  },
  {
    goal: 'sleep-better',
    icon: { ios: 'moon', android: 'bedtime' },
    title: 'Sleep better',
    body: 'Keep the phone out of bedtime',
  },
  {
    goal: 'focus-work',
    icon: { ios: 'scope', android: 'target' },
    title: 'Focus deeper',
    body: 'Protect time for real work',
  },
  {
    goal: 'be-present',
    icon: { ios: 'person.2', android: 'group' },
    title: 'Be present',
    body: 'More time with people and things you love',
  },
];

export default function GoalScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const goal = useAppStore((s) => s.goals[0]);
  const setGoals = useAppStore((s) => s.setGoals);

  return (
    <Screen
      padTop
      footer={<Button label="Continue" disabled={!goal} onPress={() => router.push('/meet')} />}
    >
      <AppText variant="title">What do you want more of?</AppText>
      <AppText variant="body" tone="secondary">
        Pick one. John&apos;s day starts from it, and you can change everything later.
      </AppText>
      {GOALS.map((g, i) => {
        const active = g.goal === goal;
        return (
          <Animated.View key={g.goal} entering={enter(i)}>
            <PressableScale
              accessibilityRole="radio"
              accessibilityState={{ selected: active }}
              onPress={() => setGoals([g.goal])}
              pressedScale={0.98}
              style={[styles.option, fieldStyle(colors, active), styles.optionRadius]}
            >
              <View
                style={[styles.iconTile, { backgroundColor: active ? colors.card : colors.raised }]}
              >
                <Icon
                  name={g.icon}
                  size={20}
                  color={active ? colors.accent : colors.inkSecondary}
                />
              </View>
              <View style={styles.optionText}>
                <AppText variant="heading">{g.title}</AppText>
                <AppText variant="caption" tone={active ? 'secondary' : 'muted'}>
                  {g.body}
                </AppText>
              </View>
            </PressableScale>
          </Animated.View>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: space.md,
  },
  optionRadius: { borderRadius: radius.lg },
  optionText: { flex: 1, gap: 2 },
  iconTile: {
    width: 40,
    height: 40,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
