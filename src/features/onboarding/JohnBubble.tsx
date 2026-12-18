import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { AppText } from '@/ui/components';
import { appear } from '@/ui/motion';
import { radius, space, useTheme } from '@/ui/theme';

/** One line John says, as a speech bubble. VoiceOver reads it as John's. */
export function JohnBubble({ text }: { text: string }) {
  return (
    <Animated.View
      entering={appear()}
      accessible
      accessibilityLabel={`John: ${text}`}
      style={useBubbleStyle()}
    >
      <AppText variant="body">{text}</AppText>
    </Animated.View>
  );
}

/** Three dots while John is about to speak; hidden from VoiceOver. */
export function JohnTyping() {
  const { colors } = useTheme();
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[useBubbleStyle(), styles.typing]}
    >
      {[0, 1, 2].map((i) => (
        <View key={i} style={[styles.dot, { backgroundColor: colors.inkMuted }]} />
      ))}
    </View>
  );
}

function useBubbleStyle() {
  const { colors } = useTheme();
  return [styles.bubble, { backgroundColor: colors.card, borderColor: colors.hairline }];
}

const styles = StyleSheet.create({
  bubble: {
    alignSelf: 'flex-start',
    maxWidth: '85%',
    paddingHorizontal: space.md,
    paddingVertical: 10,
    borderRadius: radius.lg,
    borderTopLeftRadius: radius.sm,
    borderWidth: StyleSheet.hairlineWidth * 2,
  },
  typing: { flexDirection: 'row', gap: 4, paddingVertical: 14 },
  dot: { width: 6, height: 6, borderRadius: 3 },
});
