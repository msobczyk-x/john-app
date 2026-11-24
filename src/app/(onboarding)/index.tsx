import { useRouter } from 'expo-router';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { AppText, Button, Screen } from '@/ui/components';
import { enter } from '@/ui/motion';
import { Companion } from '@/ui/skia/companion';
import { space } from '@/ui/theme';

export default function Welcome() {
  const router = useRouter();
  const { width } = useWindowDimensions();

  return (
    <Screen padTop footer={<Button label="Get started" onPress={() => router.push('/goal')} />}>
      <Animated.View entering={enter()} style={styles.hero}>
        <View style={styles.companion}>
          <Companion size={Math.min(width - space.md * 2, 320)} mood="happy" health={100} />
        </View>
      </Animated.View>
      <Animated.View entering={enter(2)} style={styles.copy}>
        <AppText variant="display" align="center">
          Less feed,{'\n'}more garden
        </AppText>
        <AppText variant="body" tone="secondary" align="center">
          Set gentle limits on the apps that pull you in, and grow a little friend every day you
          stay on track.
        </AppText>
      </Animated.View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center' },
  companion: { borderRadius: 24, overflow: 'hidden' },
  copy: { gap: 12, paddingHorizontal: space.md },
});
