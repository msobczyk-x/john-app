import { useRouter } from 'expo-router';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { GoalId } from '@/domain/life/goals';
import { GoalChips } from '@/features/onboarding/GoalChips';
import { GOAL_CHIP, INTRO_LINES } from '@/features/onboarding/intro';
import { JohnBubble, JohnTyping } from '@/features/onboarding/JohnBubble';
import { useReveal } from '@/features/onboarding/useReveal';
import { useAppStore } from '@/stores/app-store';
import { Button, Screen } from '@/ui/components';
import { RoomScene } from '@/ui/pixel/RoomScene';
import { radius, space, useTheme } from '@/ui/theme';

const EMPTY = {};

/** John, just moved into an empty flat, asks what the two of you want more of. */
export default function Meet() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const reduceMotion = useReducedMotion();
  const goals = useAppStore((s) => s.goals);
  const setGoals = useAppStore((s) => s.setGoals);

  // John replies to each goal in the order it was picked.
  const replies = goals.map((g) => GOAL_CHIP[g].reply);
  const lines = [...INTRO_LINES, ...replies];
  const shown = useReveal(lines, reduceMotion);
  const asked = shown >= INTRO_LINES.length;

  const toggle = (goal: GoalId) =>
    setGoals(goals.includes(goal) ? goals.filter((g) => g !== goal) : [...goals, goal]);

  return (
    <Screen
      followEnd
      header={
        <View style={[styles.room, { paddingTop: insets.top + space.sm }]}>
          <View style={[styles.roomFrame, { backgroundColor: colors.raised }]}>
            <RoomScene
              activity="idle"
              furniture={EMPTY}
              hour={10}
              width={Math.min(width - space.md * 2, 320)}
              accessibilityLabel="John standing in his empty new flat"
            />
          </View>
        </View>
      }
      footer={
        <Button
          label="Continue"
          disabled={goals.length === 0}
          onPress={() => router.push('/permissions')}
        />
      }
    >
      {INTRO_LINES.slice(0, shown).map((line) => (
        <JohnBubble key={line} text={line} />
      ))}
      {asked ? <GoalChips picked={goals} onToggle={toggle} /> : null}
      {replies.slice(0, shown - INTRO_LINES.length).map((line) => (
        <JohnBubble key={line} text={line} />
      ))}
      {shown < lines.length && !reduceMotion ? <JohnTyping /> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  room: { alignItems: 'center', paddingHorizontal: space.md },
  roomFrame: { borderRadius: radius.lg, overflow: 'hidden' },
});
