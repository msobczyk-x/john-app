import { useRouter } from 'expo-router';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { AppText, Button, Screen } from '@/ui/components';
import { enter } from '@/ui/motion';
import { RoomScene } from '@/ui/pixel/RoomScene';
import { radius, space, useTheme } from '@/ui/theme';

const POINTS = [
  {
    title: 'He works while you work',
    body: 'Your distracting apps stay locked, and John earns money.',
  },
  {
    title: 'He lives while you live',
    body: 'Keep your free-time limit and he earns Life Points for new hobbies.',
  },
  {
    title: 'He never suffers',
    body: 'A rough day only trims a bonus. Nothing he owns is ever taken away.',
  },
];

/** John moves into an empty flat: the first thing the user will furnish. */
export default function Meet() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { colors } = useTheme();

  return (
    <Screen
      padTop
      footer={<Button label="Help John settle in" onPress={() => router.push('/permissions')} />}
    >
      <AppText variant="title" align="center">
        This is John. He just moved in.
      </AppText>
      <Animated.View entering={enter(1)} style={[styles.room, { backgroundColor: colors.raised }]}>
        <RoomScene
          activity="idle"
          furniture={EMPTY}
          hour={10}
          width={width - space.md * 2}
          accessibilityLabel="John standing in his empty new flat"
        />
      </Animated.View>
      <View style={styles.points}>
        {POINTS.map((p, i) => (
          <Animated.View key={p.title} entering={enter(i + 2)} style={styles.point}>
            <AppText variant="heading">{p.title}</AppText>
            <AppText variant="body" tone="secondary">
              {p.body}
            </AppText>
          </Animated.View>
        ))}
      </View>
    </Screen>
  );
}

const EMPTY = {};

const styles = StyleSheet.create({
  room: { alignSelf: 'center', borderRadius: radius.lg, overflow: 'hidden' },
  points: { gap: space.md },
  point: { gap: 2 },
});
