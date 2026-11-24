import ExpoScreenTime, {
  ActivityPicker,
  isScreenTimeError,
  type ScreenTimeFeature,
  type SelectionMetadata,
  type ShieldInteraction,
  TokenLabel,
  useMonitorEvents,
  useScreenTimePermissions,
} from 'expo-screen-time';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  AppState,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { palette, radius, space } from '@/ui/theme';

const SELECTION_ID = 'spike';
const LIMIT_ACTIVITY = 'spike-limit';
const FEATURES: ScreenTimeFeature[] = ['blocking', 'monitoring', 'shieldOpenApp'];

async function run(label: string, action: () => unknown) {
  try {
    await action();
  } catch (error) {
    const message = isScreenTimeError(error)
      ? `${error.code}: ${error.message}`
      : error instanceof Error
        ? error.message
        : String(error);
    Alert.alert(`${label} failed`, message);
  }
}

function applyShield() {
  ExpoScreenTime.setShieldConfig({
    title: { text: 'Pip is guarding this app' },
    subtitle: { text: 'Take a breath. Do you really need it right now?' },
    icon: 'leaf.fill',
    backgroundColor: '#F7F4EE',
    backgroundBlurStyle: 'systemUltraThinMaterial',
    primaryButton: { text: "I'll skip it", color: '#FFFFFF', backgroundColor: '#3F6B3A' },
    secondaryButton: { text: 'Unlock mindfully', color: '#3F6B3A' },
  });
  ExpoScreenTime.setShieldActions({
    primaryAction: 'close',
    secondaryAction: { type: 'openApp' },
  });
}

export default function ScreenTimeSpike() {
  const options = useMemo(() => ({ features: FEATURES }), []);
  const [permissions, requestPermissions] = useScreenTimePermissions(options);
  const capabilities = useMemo(() => ExpoScreenTime.getCapabilities(), []);
  const { events, clearEvents } = useMonitorEvents();

  const [pickerOpen, setPickerOpen] = useState(false);
  const [metadata, setMetadata] = useState<SelectionMetadata | null>(null);
  const [interactions, setInteractions] = useState<ShieldInteraction[]>([]);
  const [status, setStatus] = useState('');

  const refresh = useCallback(async () => {
    const [meta, monitored] = await Promise.all([
      ExpoScreenTime.getSelectionMetadata(SELECTION_ID),
      ExpoScreenTime.getMonitoredActivities(),
    ]);
    setMetadata(meta);
    const drained = ExpoScreenTime.drainShieldInteractions();
    if (drained.length) setInteractions((prev) => [...drained, ...prev]);
    setStatus(
      [
        `blocked: ${ExpoScreenTime.isBlocked()}`,
        `temp unlocked: ${ExpoScreenTime.isTemporarilyUnlocked()} (${ExpoScreenTime.getRemainingUnlockSeconds()}s left)`,
        `monitoring: ${monitored.join(', ') || 'none'}`,
      ].join('\n'),
    );
  }, []);

  useEffect(() => {
    // refresh() only sets state after awaiting native calls, so this is a subscription, not a cascade.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh();
    const sub = AppState.addEventListener('change', (s) => s === 'active' && refresh());
    return () => sub.remove();
  }, [refresh]);

  const actions: { label: string; onPress: () => unknown }[] = [
    {
      label: 'Block selection now',
      onPress: () => {
        applyShield();
        ExpoScreenTime.blockSelection(SELECTION_ID);
      },
    },
    { label: 'Unblock all', onPress: () => ExpoScreenTime.unblockAll() },
    {
      label: 'Start 1-min daily limit',
      onPress: async () => {
        applyShield();
        await ExpoScreenTime.startMonitoring({
          activityName: LIMIT_ACTIVITY,
          schedule: {
            intervalStart: { hour: 0, minute: 0 },
            intervalEnd: { hour: 23, minute: 59 },
            repeats: true,
          },
          events: [
            { eventName: 'used-30s', selectionId: SELECTION_ID, threshold: 30 },
            {
              eventName: 'limit-reached',
              selectionId: SELECTION_ID,
              threshold: 60,
              blockOnThreshold: true,
            },
          ],
        });
      },
    },
    { label: 'Stop monitoring', onPress: () => ExpoScreenTime.stopAllMonitoring() },
    {
      label: 'Temporary unlock (5 min of use)',
      onPress: async () => {
        const grant = await ExpoScreenTime.temporaryUnlock(300);
        Alert.alert(
          'Unlocked',
          `Budget ${grant.budgetSeconds}s, metered every ${grant.meteringSeconds}s`,
        );
      },
    },
    { label: 'Relock', onPress: () => ExpoScreenTime.relock() },
  ];

  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={styles.container}>
      <Section title="Capabilities">
        <Mono>
          {`blocking: ${capabilities.blocking}\nshieldOpenApp: ${capabilities.shieldOpenApp}\nmax activities: ${capabilities.limits.maxMonitoredActivities}\nmin interval: ${capabilities.limits.minIntervalSeconds}s`}
        </Mono>
      </Section>

      <Section title={`Permissions: ${permissions?.status ?? '…'}`}>
        {permissions?.steps.map((step) => (
          <Mono key={step.id}>
            {`${step.id} (${step.required ? 'required' : 'optional'}): ${step.status}${step.error ? ` · ${step.error.code}` : ''}`}
          </Mono>
        ))}
        <Button
          label="Request permissions"
          onPress={() => run('Permissions', requestPermissions)}
        />
      </Section>

      <Section title="Selection">
        <Mono>
          {metadata
            ? `${metadata.applicationCount} apps · ${metadata.categoryCount} categories · ${metadata.webDomainCount} domains`
            : 'nothing picked yet'}
        </Mono>
        <Button label="Pick apps" onPress={() => setPickerOpen(true)} />
      </Section>

      <Section title="Actions">
        {actions.map((a) => (
          <Button
            key={a.label}
            label={a.label}
            onPress={() => run(a.label, a.onPress).then(refresh)}
          />
        ))}
        <Mono>{status}</Mono>
      </Section>

      <Section title={`Shield taps (${interactions.length})`}>
        {interactions.map((i) => (
          <View key={`${i.timestamp}-${i.button}`} style={styles.row}>
            {i.target ? (
              <TokenLabel
                handle={i.target.handle}
                tokenType={i.target.type}
                displayMode="icon-only"
                style={styles.icon}
              />
            ) : null}
            <Mono>
              {`${new Date(i.timestamp).toLocaleTimeString()} · ${i.button === 'primary' ? 'urge resisted' : 'unlock requested'} · ${i.activityName ?? 'manual'}`}
            </Mono>
          </View>
        ))}
        <Button label="Drain now" onPress={refresh} />
      </Section>

      <Section title={`Monitor events (${events.length})`}>
        {events.map((e) => (
          <Mono key={e.id}>
            {`${new Date(e.timestamp).toLocaleTimeString()} · ${e.activityName} · ${e.eventType}${e.eventName ? ` · ${e.eventName}` : ''}`}
          </Mono>
        ))}
        <Button label="Clear" onPress={clearEvents} />
      </Section>

      <Modal visible={pickerOpen} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.modal}>
          <ActivityPicker
            selectionId={SELECTION_ID}
            headerText="Pick the apps that pull you in"
            style={styles.picker}
            onSelectionChange={(e) => setMetadata(e.nativeEvent.metadata)}
          />
          <Button label="Done" onPress={() => setPickerOpen(false)} />
        </View>
      </Modal>
    </ScrollView>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

function Mono({ children }: { children: React.ReactNode }) {
  return <Text style={styles.mono}>{children}</Text>;
}

function Button({ label, onPress }: { label: string; onPress: () => unknown }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { padding: space.md, gap: space.md },
  section: {
    backgroundColor: palette.card,
    borderRadius: radius.md,
    padding: space.md,
    gap: space.sm,
  },
  sectionTitle: { fontSize: 15, fontWeight: '500', color: palette.ink },
  mono: { fontFamily: 'Menlo', fontSize: 12, color: palette.inkMuted, flexShrink: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  icon: { width: 24, height: 24 },
  button: {
    backgroundColor: palette.accent,
    borderRadius: radius.sm,
    paddingVertical: space.sm + 2,
    alignItems: 'center',
  },
  pressed: { opacity: 0.75, transform: [{ scale: 0.98 }] },
  buttonText: { color: 'white', fontWeight: '500' },
  modal: { flex: 1, padding: space.md, gap: space.md, backgroundColor: palette.surface },
  picker: { flex: 1 },
});
