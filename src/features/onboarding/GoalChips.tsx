import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { GOAL_IDS, GOALS, type GoalId, MAX_GOALS } from '@/domain/life/goals';
import { AppText, Icon, PressableScale } from '@/ui/components';
import { enter } from '@/ui/motion';
import { fieldStyle, radius, space, useTheme } from '@/ui/theme';

import { GOAL_CHIP } from './intro';

type Props = { picked: readonly GoalId[]; onToggle: (goal: GoalId) => void };

/** The answers to John's question: up to MAX_GOALS goals, as checkboxes. */
export function GoalChips({ picked, onToggle }: Props) {
  const { colors } = useTheme();
  const full = picked.length >= MAX_GOALS;
  return (
    <View style={styles.wrap}>
      {GOAL_IDS.map((goal, i) => {
        const checked = picked.includes(goal);
        const disabled = full && !checked;
        const { title } = GOALS[goal];
        return (
          <Animated.View key={goal} entering={enter(i)}>
            <PressableScale
              accessibilityRole="checkbox"
              accessibilityLabel={title}
              accessibilityState={{ checked }}
              accessibilityHint={disabled ? `Up to ${MAX_GOALS} goals` : undefined}
              disabled={disabled}
              onPress={() => onToggle(goal)}
              style={[styles.chip, fieldStyle(colors, checked)]}
            >
              <Icon
                name={GOAL_CHIP[goal].icon}
                size={16}
                color={checked ? colors.accent : colors.inkSecondary}
              />
              <AppText variant="label">{title}</AppText>
            </PressableScale>
          </Animated.View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, justifyContent: 'flex-end' },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: radius.pill,
  },
});
