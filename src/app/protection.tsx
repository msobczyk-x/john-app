import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { useProtectionStep } from '@/screentime/useProtectionStep';
import { AppText, Button, Card, Icon, Screen } from '@/ui/components';
import { icons } from '@/ui/icons';
import { enter } from '@/ui/motion';
import { space, useTheme } from '@/ui/theme';

/** Shown in Settings › Accessibility; comes from the library's `expo_st_accessibility_label`. */
const SERVICE_NAME = 'Screen Time protection';

const POINTS = [
  'Android tells us when one of the apps you chose to limit opens, in any profile, so the pause screen can appear over it',
  'It does not read what is on your screen, what you type, or anything inside other apps',
  'Nothing it sees leaves your phone or is shared with anyone',
  'It is optional, and you can turn it off at any time in Settings › Accessibility',
];

/**
 * Google Play's prominent disclosure for the accessibility detector: what it
 * accesses, how it is used, and an explicit agreement before the user is sent
 * to Settings. Android only; the entry point is hidden elsewhere.
 */
export default function Protection() {
  const router = useRouter();
  const { colors } = useTheme();
  const { step, enable, openSettings } = useProtectionStep();
  const [busy, setBusy] = useState(false);
  const on = step?.status === 'granted';
  const restricted = step?.status === 'restricted';

  const agree = async () => {
    setBusy(true);
    try {
      await enable();
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen
      padTop
      footer={
        on ? (
          <>
            <Button
              label="Open Settings to turn it off"
              variant="secondary"
              onPress={openSettings}
            />
            <Button label="Done" variant="ghost" onPress={() => router.back()} />
          </>
        ) : (
          <>
            <Button label="Agree and open Settings" disabled={busy || restricted} onPress={agree} />
            <Button label="Not now" variant="ghost" onPress={() => router.back()} />
          </>
        )
      }
    >
      <Animated.View entering={enter()} style={styles.header}>
        <AppText variant="title">Catch every copy of a limited app</AppText>
        <AppText variant="body" tone="secondary">
          Some apps can also be opened from a work profile, Private Space or as a cloned copy. Usage
          access cannot see those. Android’s accessibility service can.
        </AppText>
      </Animated.View>

      <Animated.View entering={enter(1)}>
        <Card style={styles.points}>
          {POINTS.map((point) => (
            <View key={point} style={styles.point}>
              <Icon name={icons.check} size={14} color={colors.success} style={styles.bullet} />
              <AppText variant="body" style={styles.pointText}>
                {point}
              </AppText>
            </View>
          ))}
        </Card>
      </Animated.View>

      <Animated.View entering={enter(2)}>
        <AppText variant="caption" tone={restricted ? 'danger' : 'muted'}>
          {on
            ? `${SERVICE_NAME} is on`
            : restricted
              ? 'Android blocks this for apps installed outside the Play Store. Open App info, tap ⋮, choose “Allow restricted settings”, then come back'
              : `In Settings, open “${SERVICE_NAME}” and switch it on. Android then shows the same full-control warning it shows for every accessibility service; this one only asks to be told which app opened`}
        </AppText>
      </Animated.View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: space.sm },
  points: { gap: space.md },
  point: { flexDirection: 'row', gap: space.sm },
  bullet: { marginTop: 4 },
  pointText: { flex: 1 },
});
