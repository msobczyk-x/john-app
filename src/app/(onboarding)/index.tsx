import { useRouter } from 'expo-router';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { AppText, Button, Screen } from '@/ui/components';
import { Companion } from '@/ui/skia/companion';
import { space } from '@/ui/theme';

export default function Welcome() {
  const router = useRouter();
  const { width } = useWindowDimensions();

  return (
    <Screen padTop footer={<Button label="Get started" onPress={() => router.push('/goal')} />}>
      <Animated.View entering={FadeInDown.springify().damping(16)} style={styles.hero}>
        <View style={styles.companion}>
          <Companion size={Math.min(width - space.md * 2, 320)} mood="happy" health={100} />
        </View>
      </Animated.View>
      <Animated.View entering={FadeInDown.delay(120).springify().damping(16)} style={styles.copy}>
        <AppText variant="display" align="center">
          Scroll less.{'\n'}Live more.
        </AppText>
        <AppText variant="body" tone="muted" align="center">
          Set gentle limits on the apps that pull you in, and grow a little friend every day you
          stay on track.
        </AppText>
      </Animated.View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center' },
  companion: { borderRadius: 32, overflow: 'hidden' },
  copy: { gap: space.md, paddingHorizontal: space.md },
});
