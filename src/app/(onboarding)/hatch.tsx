import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, TextInput, useWindowDimensions, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import { useAppStore } from '@/stores/app-store';
import { AppText, Button, Screen } from '@/ui/components';
import { EggHatch } from '@/ui/skia/EggHatch';
import { radius, space, useTheme } from '@/ui/theme';

export default function Hatch() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { colors } = useTheme();
  const name = useAppStore((s) => s.companionName);
  const setName = useAppStore((s) => s.setCompanionName);
  const [hatched, setHatched] = useState(false);

  return (
    <Screen
      padTop
      footer={
        hatched ? (
          <Button
            label={`Hi, ${name.trim() || 'friend'}!`}
            disabled={!name.trim()}
            onPress={() => router.push('/permissions')}
          />
        ) : null
      }
    >
      <AppText variant="title" align="center">
        {hatched ? 'Say hello' : 'Something is about to hatch'}
      </AppText>
      <AppText variant="body" tone="muted" align="center">
        {hatched
          ? 'It grows when you stick to your limits and naps when you do not.'
          : 'Tap the egg a few times.'}
      </AppText>
      <View style={styles.stage}>
        <EggHatch size={Math.min(width - space.md * 2, 340)} onHatched={() => setHatched(true)} />
      </View>
      {hatched ? (
        <Animated.View entering={FadeInDown.springify().damping(16)} style={styles.nameRow}>
          <AppText variant="caption" tone="muted">
            NAME YOUR COMPANION
          </AppText>
          <TextInput
            value={name}
            onChangeText={setName}
            maxLength={16}
            autoCorrect={false}
            style={[
              styles.input,
              { color: colors.ink, backgroundColor: colors.card, borderColor: colors.accentSoft },
            ]}
          />
        </Animated.View>
      ) : (
        <Animated.View entering={FadeIn} />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  stage: { alignItems: 'center' },
  nameRow: { gap: space.sm },
  input: {
    fontSize: 20,
    fontWeight: '600',
    textAlign: 'center',
    borderWidth: 1.5,
    borderRadius: radius.md,
    paddingVertical: space.sm + 4,
  },
});
