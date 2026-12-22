import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { GOAL_IDS, GOALS, type GoalId, MAX_GOALS } from '@/domain/life/goals';
import { AppText, Icon, PressableScale } from '@/ui/components';
import { iconFor } from '@/ui/icons';
import { enter } from '@/ui/motion';
import { fieldStyle, radius, space, useTheme } from '@/ui/theme';

type Props =
  | { picked: readonly GoalId[]; onToggle: (goal: GoalId) => void }
  | { options: readonly GoalId[]; onPick: (goal: GoalId) => void };

/**
 * The answers to John's question: up to MAX_GOALS goals as checkboxes, or with
 * `options` one of those goals, as buttons.
 */
export function GoalChips(props: Props) {
  const { colors } = useTheme();
  const single = 'options' in props;
  const picked = single ? [] : props.picked;
  const onPress = single ? props.onPick : props.onToggle;
  const full = picked.length >= MAX_GOALS;
  return (
    <View style={[styles.wrap, single && styles.start]}>
      {(single ? props.options : GOAL_IDS).map((goal, i) => {
        const checked = picked.includes(goal);
        const disabled = full && !checked;
        const { title } = GOALS[goal];
        return (
          <Animated.View key={goal} entering={enter(i)} style={styles.slot}>
            <PressableScale
              accessibilityRole={single ? 'button' : 'checkbox'}
              accessibilityLabel={title}
              accessibilityState={single ? undefined : { checked }}
              accessibilityHint={disabled ? `Up to ${MAX_GOALS} goals` : undefined}
              disabled={disabled}
              onPress={() => onPress(goal)}
              style={[styles.chip, fieldStyle(colors, checked)]}
            >
              <Icon
                name={iconFor(goal)}
                size={16}
                color={checked ? colors.accent : colors.inkSecondary}
              />
              <AppText variant="label" style={styles.title}>
                {title}
              </AppText>
            </PressableScale>
          </Animated.View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, justifyContent: 'flex-end' },
  start: { justifyContent: 'flex-start' },
  // Large text wraps inside the chip instead of running off the screen.
  slot: { maxWidth: '100%' },
  title: { flexShrink: 1 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: radius.pill,
  },
});
