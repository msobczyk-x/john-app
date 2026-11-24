import { useRouter } from 'expo-router';
import ExpoScreenTime, { type PermissionStep, useScreenTimePermissions } from 'expo-screen-time';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { LinearTransition } from 'react-native-reanimated';

import { FEATURES } from '@/screentime/permissions';
import { AppText, Button, Card, Icon, Screen } from '@/ui/components';
import { icons } from '@/ui/icons';
import { enter } from '@/ui/motion';
import { useTheme } from '@/ui/theme';

const COPY: Partial<Record<PermissionStep['id'], { title: string; body: string }>> = {
  screenTime: {
    title: 'Screen Time',
    body: 'Lets us block the apps you choose. Apple keeps your usage private; we never see which apps you open.',
  },
  notifications: {
    title: 'Notifications',
    body: 'So "Unlock" on a blocked app can bring you here for a mindful pause.',
  },
  usageAccess: { title: 'Usage access', body: 'Lets us notice when a limited app is opened.' },
  overlay: {
    title: 'Display over apps',
    body: 'Lets us show the pause screen over a limited app.',
  },
  batteryOptimization: {
    title: 'Battery',
    body: 'Keeps limits working when your phone is idle.',
  },
  deviceAdmin: { title: 'Device admin', body: 'Optional: makes limits harder to switch off.' },
  backgroundAutostart: { title: 'Autostart', body: 'Keeps limits running after a restart.' },
  accessibility: {
    title: 'Accessibility',
    body: 'Optional: catches cloned and work-profile apps.',
  },
};

export default function Permissions() {
  const router = useRouter();
  const { colors } = useTheme();
  const options = useMemo(() => ({ features: FEATURES }), []);
  const [status, request] = useScreenTimePermissions(options);
  const [busy, setBusy] = useState(false);
  const required = status?.steps.filter((s) => s.required) ?? [];
  const nextStep = required.find((s) => s.status !== 'granted');

  const ask = async () => {
    setBusy(true);
    try {
      if (nextStep) {
        await ExpoScreenTime.requestScreenTimePermissionsAsync({ ...options, step: nextStep.id });
      }
      await request();
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen
      padTop
      footer={
        <>
          {status?.granted ? (
            <Button label="Continue" onPress={() => router.push('/first-group')} />
          ) : (
            <Button
              label={nextStep ? `Allow ${COPY[nextStep.id]?.title ?? nextStep.id}` : 'Allow'}
              disabled={busy}
              onPress={ask}
            />
          )}
          {!status?.granted ? (
            <Button variant="ghost" label="Not now" onPress={() => router.push('/first-group')} />
          ) : null}
        </>
      }
    >
      <AppText variant="title">A few permissions</AppText>
      <AppText variant="body" tone="secondary">
        Blocking happens on your phone. Nothing about the apps you use ever leaves it.
      </AppText>
      {required.map((step, i) => {
        const copy = COPY[step.id];
        const granted = step.status === 'granted';
        return (
          <Animated.View key={step.id} entering={enter(i)} layout={LinearTransition}>
            <Card style={styles.row}>
              <View
                style={[styles.dot, { backgroundColor: granted ? colors.success : colors.raised }]}
              >
                {granted ? (
                  <Icon name={icons.check} size={14} color={colors.card} />
                ) : (
                  <AppText variant="label" tone="secondary">
                    {i + 1}
                  </AppText>
                )}
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <AppText variant="heading">{copy?.title ?? step.id}</AppText>
                <AppText variant="caption" tone="muted">
                  {copy?.body}
                </AppText>
                {step.error ? (
                  <AppText variant="caption" tone="danger">
                    {step.error.message}
                  </AppText>
                ) : null}
              </View>
            </Card>
          </Animated.View>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  dot: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
});
