import { useState } from 'react';
import {
  AccessibilityInfo,
  type GestureResponderEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';

import type { CheckInAnswer, GoalReview } from '@/domain/life/check-in';
import { GOALS } from '@/domain/life/goals';
import { dayKey } from '@/domain/time';
import { GoalChips } from '@/features/onboarding/GoalChips';
import { JohnBubble } from '@/features/onboarding/JohnBubble';
import { useAppStore } from '@/stores/app-store';
import { useRuntimeStore } from '@/stores/runtime-store';
import { AppText, Button } from '@/ui/components';
import { space } from '@/ui/theme';

import { checkInChoice, checkInQuestion, checkInReply, GOAL_DAYS, plural } from './copy';

type Props = {
  review: GoalReview;
  /** A tap on empty space. */
  onPress: (e: GestureResponderEvent) => void;
  /** Turns the page for VoiceOver, which can't reach that empty space. */
  onNext: () => void;
};

/** One goal in the weekly summary: how it went, then John's question or his reply to the answer. */
export function GoalCheckIn({ review, onPress, onNext }: Props) {
  const { goal, kept, target, short, answer, offers } = review;
  const today = dayKey(useRuntimeStore((s) => s.now));
  const answerCheckIn = useAppStore((s) => s.answerCheckIn);
  const [swapping, setSwapping] = useState(false);

  const { title } = GOALS[goal];
  const [one, many] = GOAL_DAYS[goal];
  const result = kept === 0 ? `No ${many} kept this time` : `${plural(kept, one, many)} kept`;
  const aim = `We aimed for ${target}${short ? ' in a short week' : ''}`;

  const swaps = offers.flatMap((o) => (o.choice === 'swap' ? [o] : []));
  const choose = (offer: CheckInAnswer) => {
    answerCheckIn(goal, offer);
    AccessibilityInfo.announceForAccessibility(`John: ${checkInReply(goal, offer, today)}`);
  };

  return (
    // With large text the choices can be taller than the screen, so they scroll.
    <ScrollView
      alwaysBounceVertical={false}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.fill}
    >
      <Pressable accessible={false} onPress={onPress} style={styles.content}>
        <View
          accessible
          accessibilityLabel={`${title}. ${result}. ${aim}.`}
          accessibilityHint="Goes to the next card"
          onAccessibilityTap={onNext}
          style={styles.result}
        >
          <AppText variant="label" tone="lightMuted">
            {title}
          </AppText>
          <AppText variant="display" tone="light">
            {result}
          </AppText>
          <AppText variant="heading" tone="lightMuted">
            {aim}
          </AppText>
        </View>
        {/* Until answered, a tap that just misses a choice must not turn the page. */}
        <View style={styles.talk} onStartShouldSetResponder={() => !answer}>
          {answer ? (
            <JohnBubble key="reply" text={checkInReply(goal, answer, today)} />
          ) : swapping ? (
            <>
              <JohnBubble key="swap" text="What should we try instead?" />
              <GoalChips
                options={swaps.map((o) => o.to)}
                onPick={(to) => swaps.filter((o) => o.to === to).forEach(choose)}
              />
              <Button label="Never mind" variant="secondary" onPress={() => setSwapping(false)} />
            </>
          ) : (
            <>
              <JohnBubble key="question" text={checkInQuestion(kept >= target)} />
              <View style={styles.choices}>
                {offers.map((offer) =>
                  offer.choice === 'swap' ? null : (
                    <Button
                      key={offer.choice}
                      label={checkInChoice(goal, offer)}
                      variant={offer.choice === 'keep' ? 'primary' : 'secondary'}
                      onPress={() => choose(offer)}
                    />
                  ),
                )}
                {swaps.length > 0 ? (
                  <Button
                    label="Swap the goal"
                    variant="secondary"
                    onPress={() => setSwapping(true)}
                  />
                ) : null}
              </View>
            </>
          )}
        </View>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fill: { flexGrow: 1 },
  content: { flexGrow: 1, justifyContent: 'center', gap: space.md },
  talk: { gap: space.md },
  result: { gap: space.xs },
  choices: { gap: space.sm },
});
