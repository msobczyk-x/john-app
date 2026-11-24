import { useRouter } from 'expo-router';
import { StyleSheet } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { type Goal, useAppStore } from '@/stores/app-store';
import { AppText, Button, PressableScale, Screen } from '@/ui/components';
import { radius, space, useTheme } from '@/ui/theme';

const GOALS: { goal: Goal; emoji: string; title: string; body: string }[] = [
  {
    goal: 'less-scrolling',
    emoji: '🌀',
    title: 'Stop doom-scrolling',
    body: 'Break the endless feed loop',
  },
  {
    goal: 'better-sleep',
    emoji: '🌙',
    title: 'Sleep better',
    body: 'Keep the phone out of bedtime',
  },
  { goal: 'more-focus', emoji: '🎯', title: 'Focus deeper', body: 'Protect time for real work' },
  {
    goal: 'be-present',
    emoji: '🌿',
    title: 'Be present',
    body: 'More time with people and things you love',
  },
];

export default function GoalScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const goal = useAppStore((s) => s.goal);
  const setGoal = useAppStore((s) => s.setGoal);

  return (
    <Screen
      padTop
      footer={<Button label="Continue" disabled={!goal} onPress={() => router.push('/hatch')} />}
    >
      <AppText variant="title">What do you want more of?</AppText>
      <AppText variant="body" tone="muted">
        Pick one. We will tune nudges and challenges around it.
      </AppText>
      {GOALS.map((g, i) => {
        const active = g.goal === goal;
        return (
          <Animated.View
            key={g.goal}
            entering={FadeInDown.delay(i * 60)
              .springify()
              .damping(16)}
          >
            <PressableScale
              accessibilityRole="radio"
              accessibilityState={{ selected: active }}
              onPress={() => setGoal(g.goal)}
              pressedScale={0.98}
              style={[
                styles.option,
                {
                  backgroundColor: active ? colors.accent : colors.card,
                  borderColor: active ? colors.accent : colors.accentSoft,
                },
              ]}
            >
              <AppText variant="title">{g.emoji}</AppText>
              <Animated.View style={{ flex: 1 }}>
                <AppText variant="heading" tone={active ? 'inverse' : 'default'}>
                  {g.title}
                </AppText>
                <AppText variant="caption" tone={active ? 'inverse' : 'muted'}>
                  {g.body}
                </AppText>
              </Animated.View>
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
    gap: space.md,
    padding: space.md,
    borderRadius: radius.lg,
    borderWidth: 1.5,
  },
});
