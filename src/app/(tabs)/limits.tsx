import { useRouter } from 'expo-router';
import { Alert, StyleSheet, View } from 'react-native';
import Animated, { LinearTransition } from 'react-native-reanimated';

import { activityCount, MAX_ACTIVITIES } from '@/domain/groups/activities';
import { FRICTION_MODES } from '@/domain/groups/types';
import { resetApp, seedDemoHistory } from '@/features/dev/demo';
import { ProtectionCard } from '@/features/protection/ProtectionCard';
import { useAppStore } from '@/stores/app-store';
import { AppText, Button, Card, PressableScale, Screen, Toggle } from '@/ui/components';
import { enter } from '@/ui/motion';
import { radius, space, useTheme } from '@/ui/theme';

export default function Limits() {
  const router = useRouter();
  const { colors } = useTheme();
  const groups = useAppStore((s) => s.groups);
  const upsertGroup = useAppStore((s) => s.upsertGroup);
  const used = activityCount(groups);
  const full = used + 1 > MAX_ACTIVITIES;

  return (
    <Screen
      padTop
      tabBar
      footer={
        <Button label="Add a limit" disabled={full} onPress={() => router.push('/group/new')} />
      }
    >
      <View style={styles.header}>
        <AppText variant="title">Limits</AppText>
        <AppText variant="caption" tone="muted" style={styles.tabular}>
          {used} of {MAX_ACTIVITIES} limit slots in use · each group and each schedule uses one
        </AppText>
      </View>

      {groups.map((group, i) => {
        const friction = FRICTION_MODES.find((f) => f.mode === group.friction)?.title;
        return (
          <Animated.View key={group.id} entering={enter(i)} layout={LinearTransition}>
            <PressableScale
              accessibilityRole="button"
              accessibilityLabel={`Edit ${group.name}`}
              pressedScale={0.98}
              onPress={() => router.push({ pathname: '/group/[id]', params: { id: group.id } })}
            >
              <Card style={[styles.row, !group.enabled && { opacity: 0.55 }]}>
                <View style={[styles.emojiTile, { backgroundColor: colors.raised }]}>
                  <AppText variant="heading" style={styles.emoji}>
                    {group.emoji}
                  </AppText>
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <AppText variant="heading">{group.name}</AppText>
                  <AppText variant="caption" tone="muted">
                    {group.dailyLimitMin} min a day · {friction}
                    {group.schedules.length
                      ? ` · ${group.schedules.map((s) => s.label).join(', ')}`
                      : ''}
                  </AppText>
                </View>
                <Toggle
                  accessibilityLabel={`${group.name} enabled`}
                  value={group.enabled}
                  onValueChange={(enabled) => upsertGroup({ ...group, enabled })}
                />
              </Card>
            </PressableScale>
          </Animated.View>
        );
      })}

      <ProtectionCard />

      {__DEV__ ? (
        <View style={styles.dev}>
          <Button
            variant="ghost"
            label="Companion spike"
            onPress={() => router.push('/spike/companion')}
          />
          <Button
            variant="ghost"
            label="Screen Time spike"
            onPress={() => router.push('/spike/screen-time')}
          />
          <Button
            variant="ghost"
            label="Seed demo history"
            onPress={() => seedDemoHistory().catch((e) => Alert.alert('Could not seed', String(e)))}
          />
          <Button
            variant="ghost"
            label="Reset app"
            onPress={() =>
              Alert.alert('Reset everything?', 'History and settings are wiped.', [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Reset', style: 'destructive', onPress: resetApp },
              ])
            }
          />
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: space.xs, marginBottom: space.xs },
  tabular: { fontVariant: ['tabular-nums'] },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  emojiTile: {
    width: 44,
    height: 44,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: { fontSize: 22, lineHeight: 28 },
  dev: { marginTop: space.lg },
});
