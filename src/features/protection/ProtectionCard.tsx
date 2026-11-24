import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { useProtectionStep } from '@/screentime/useProtectionStep';
import { AppText, Card, Icon, PressableScale } from '@/ui/components';
import { icons } from '@/ui/icons';
import { space } from '@/ui/theme';

/** Entry to the optional accessibility detector; renders nothing where the build has none. */
export function ProtectionCard() {
  const router = useRouter();
  const { step } = useProtectionStep();
  if (!step) return null;

  const on = step.status === 'granted';
  return (
    <View style={styles.section}>
      <AppText variant="label" tone="secondary">
        Protection
      </AppText>
      <PressableScale
        accessibilityRole="button"
        accessibilityLabel={`Cloned and work-profile apps, ${on ? 'on' : 'off'}`}
        pressedScale={0.98}
        onPress={() => router.push('/protection')}
      >
        <Card style={styles.row}>
          <View style={styles.text}>
            <AppText variant="heading">Cloned and work-profile apps</AppText>
            <AppText variant="caption" tone="muted">
              {on
                ? 'On · limits apply in every profile'
                : 'Off · limits apply to your main profile'}
            </AppText>
          </View>
          <Icon name={icons.chevron} />
        </Card>
      </PressableScale>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: space.sm, marginTop: space.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  text: { flex: 1, gap: 2 },
});
