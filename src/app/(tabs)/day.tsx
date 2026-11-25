import { useRouter } from 'expo-router';
import { Alert, StyleSheet, View } from 'react-native';
import Animated, { LinearTransition } from 'react-native-reanimated';

import { activityCount, MAX_ACTIVITIES } from '@/domain/groups/activities';
import { FRICTION_MODES } from '@/domain/groups/types';
import { activityFor, BLOCK_LABEL, monitoredGroups, validateDay } from '@/domain/life/schedule';
import { formatClock } from '@/domain/life/shield';
import { VacationCard } from '@/features/day/VacationCard';
import { weekdaysLabel } from '@/features/day/weekdays';
import { resetApp, seedDemoHistory } from '@/features/dev/demo';
import { formatMinutes } from '@/features/life/copy';
import { ProtectionCard } from '@/features/protection/ProtectionCard';
import { useAppStore } from '@/stores/app-store';
import { AppText, Button, Card, Icon, PressableScale, Screen } from '@/ui/components';
import { icons } from '@/ui/icons';
import { enter } from '@/ui/motion';
import { PixelScene } from '@/ui/pixel/PixelScene';
import { space, useTheme } from '@/ui/theme';

function minutesOfDay(t: { hour: number; minute: number }) {
  return t.hour * 60 + t.minute;
}

export default function Day() {
  const router = useRouter();
  const { colors } = useTheme();
  const groups = useAppStore((s) => s.groups);
  const day = useAppStore((s) => s.day);
  const list = groups[0];
  const blocks = [...day].sort((a, b) => minutesOfDay(a.start) - minutesOfDay(b.start));
  const used = activityCount(monitoredGroups(groups, day));
  const errors = validateDay(day);
  const friction = FRICTION_MODES.find((f) => f.mode === list?.friction)?.title;

  return (
    <Screen padTop tabBar>
      <View style={styles.header}>
        <AppText variant="title">John&apos;s day</AppText>
        <AppText variant="caption" tone="muted">
          John follows your schedule. Blocks marked locked keep your distracting apps away.
        </AppText>
      </View>

      <PressableScale
        accessibilityRole="button"
        accessibilityLabel="Edit distracting apps"
        pressedScale={0.98}
        onPress={() => router.push({ pathname: '/group/[id]', params: { id: list?.id ?? 'new' } })}
      >
        <Card style={styles.row}>
          <View style={styles.text}>
            <AppText variant="heading">Distracting apps</AppText>
            <AppText variant="caption" tone="muted">
              {list
                ? `${formatMinutes(list.dailyLimitMin)} of free screen time a day · ${friction}`
                : 'Not chosen yet'}
            </AppText>
          </View>
          <Icon name={icons.chevron} />
        </Card>
      </PressableScale>

      <View style={styles.section}>
        <AppText variant="label" tone="secondary">
          Blocks
        </AppText>
        {blocks.map((block, i) => (
          <Animated.View key={block.id} entering={enter(i)} layout={LinearTransition}>
            <PressableScale
              accessibilityRole="button"
              accessibilityLabel={`Edit ${BLOCK_LABEL[block.kind]} block`}
              pressedScale={0.98}
              onPress={() => router.push({ pathname: '/block/[id]', params: { id: block.id } })}
            >
              <Card style={styles.row}>
                <View style={[styles.thumb, { backgroundColor: colors.raised }]}>
                  <PixelScene scene={activityFor(block)} size={48} />
                </View>
                <View style={styles.text}>
                  <AppText variant="heading">{BLOCK_LABEL[block.kind]}</AppText>
                  <AppText variant="caption" tone="muted" style={styles.tabular}>
                    {formatClock(block.start)}–{formatClock(block.end)} ·{' '}
                    {weekdaysLabel(block.weekdays)}
                  </AppText>
                </View>
                {block.blocksDistractions ? (
                  <Icon name={icons.lock} color={colors.accent} accessibilityLabel="Locked" />
                ) : null}
              </Card>
            </PressableScale>
          </Animated.View>
        ))}
        {errors.length ? (
          <AppText variant="caption" tone="danger">
            Some blocks overlap or are shorter than 15 minutes. Blocking follows the valid ones.
          </AppText>
        ) : null}
        <Button
          variant="secondary"
          label="Add a block"
          disabled={used + 1 > MAX_ACTIVITIES}
          onPress={() => router.push({ pathname: '/block/[id]', params: { id: 'new' } })}
        />
        <AppText variant="caption" tone="muted" align="center" style={styles.tabular}>
          {used} of {MAX_ACTIVITIES} Screen Time slots in use
        </AppText>
      </View>

      <VacationCard />

      <ProtectionCard />

      {__DEV__ ? (
        <View style={styles.dev}>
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
              Alert.alert('Reset everything?', 'History, purchases and settings are wiped.', [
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
  section: { gap: space.sm, marginTop: space.sm },
  tabular: { fontVariant: ['tabular-nums'] },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  text: { flex: 1, gap: 2 },
  thumb: { width: 48, height: 48, borderRadius: 10, overflow: 'hidden' },
  dev: { marginTop: space.lg },
});
