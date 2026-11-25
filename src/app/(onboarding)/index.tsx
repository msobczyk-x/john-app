import { useRouter } from 'expo-router';
import { StyleSheet, useWindowDimensions } from 'react-native';
import Animated from 'react-native-reanimated';

import { AppText, Button, Screen } from '@/ui/components';
import { enter } from '@/ui/motion';
import { RoomScene } from '@/ui/pixel/RoomScene';
import { radius, space, useTheme } from '@/ui/theme';

const WELCOME_ROOM = {
  floorLeft: 'monstera',
  wallLeft: 'poster',
  rug: 'rug-round',
  window: 'curtains',
};

export default function Welcome() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { colors } = useTheme();

  return (
    <Screen padTop footer={<Button label="Get started" onPress={() => router.push('/goal')} />}>
      <Animated.View entering={enter()} style={[styles.room, { backgroundColor: colors.raised }]}>
        <RoomScene
          activity="guitar"
          furniture={WELCOME_ROOM}
          hour={18}
          width={width - space.md * 2}
          accessibilityLabel="John playing guitar in his apartment"
        />
      </Animated.View>
      <Animated.View entering={enter(2)} style={styles.copy}>
        <AppText variant="display" align="center">
          john.
        </AppText>
        <AppText variant="heading" align="center">
          Less scrolling. More living.
        </AppText>
        <AppText variant="body" tone="secondary" align="center">
          John has a life of his own, and it follows yours. The less you use your phone, the better
          his life becomes.
        </AppText>
      </Animated.View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  room: { alignSelf: 'center', borderRadius: radius.lg, overflow: 'hidden' },
  copy: { gap: 12, paddingHorizontal: space.md },
});
