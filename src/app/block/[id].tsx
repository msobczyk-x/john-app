import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';

import { MAX_ACTIVITIES, validateGroups } from '@/domain/groups/activities';
import {
  activityFor,
  BLOCK_LABEL,
  type BlockKind,
  type Hobby,
  type LifeBlock,
  monitoredGroups,
  validateDay,
} from '@/domain/life/schedule';
import { HOBBY_PRICES } from '@/domain/life/shop';
import { TimeStepper } from '@/features/day/TimeStepper';
import { WEEK } from '@/features/day/weekdays';
import { useLife } from '@/features/life/useLife';
import { newId, useAppStore } from '@/stores/app-store';
import { AppText, Button, PressableScale, Screen, Toggle } from '@/ui/components';
import { PixelScene } from '@/ui/pixel/PixelScene';
import { fieldStyle, radius, space, useTheme } from '@/ui/theme';

const KINDS: BlockKind[] = ['morning', 'work', 'hobby', 'sleep', 'break'];
const HOBBY_LABEL: Record<Hobby, string> = {
  reading: 'Reading',
  guitar: 'Guitar',
  training: 'Training',
  painting: 'Painting',
};

function draftBlock(): LifeBlock {
  return {
    id: newId(),
    kind: 'break',
    start: { hour: 12, minute: 0 },
    end: { hour: 13, minute: 0 },
    blocksDistractions: true,
  };
}

const ERROR_TEXT: Record<string, string> = {
  BLOCK_TOO_SHORT: 'A block needs at least 15 minutes.',
  BLOCKS_OVERLAP: 'This block overlaps another one.',
  NO_WEEKDAYS: 'Pick at least one day.',
};

export default function BlockEditor() {
  const router = useRouter();
  const { colors } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const day = useAppStore((s) => s.day);
  const groups = useAppStore((s) => s.groups);
  const setDay = useAppStore((s) => s.setDay);
  const { hobbies } = useLife();
  const existing = day.find((b) => b.id === id);
  const [block, setBlock] = useState<LifeBlock>(() => existing ?? draftBlock());

  const next = existing ? day.map((b) => (b.id === block.id ? block : b)) : [...day, block];
  const dayErrors = validateDay(next).filter((e) =>
    'blockId' in e ? e.blockId === block.id : e.blockIds.includes(block.id),
  );
  const overBudget = validateGroups(monitoredGroups(groups, next)).some(
    (e) => e.code === 'TOO_MANY_ACTIVITIES',
  );
  const selected = new Set(block.weekdays ?? WEEK.map((w) => w.day));

  const toggleDay = (d: number) => {
    const days = new Set(selected);
    if (days.has(d)) days.delete(d);
    else days.add(d);
    setBlock({ ...block, weekdays: days.size === 7 ? undefined : [...days].sort() });
  };

  const save = () => {
    setDay(next);
    router.back();
  };

  const remove = () =>
    Alert.alert(`Remove ${BLOCK_LABEL[block.kind]}?`, 'John stops following this block.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => {
          setDay(day.filter((b) => b.id !== block.id));
          router.back();
        },
      },
    ]);

  return (
    <>
      <Stack.Screen options={{ title: existing ? BLOCK_LABEL[block.kind] : 'New block' }} />
      <Screen
        footer={
          <>
            <Button label="Save" disabled={dayErrors.length > 0 || overBudget} onPress={save} />
            {existing ? <Button variant="ghost" label="Remove" onPress={remove} /> : null}
          </>
        }
      >
        <View style={[styles.preview, { backgroundColor: colors.raised }]}>
          <PixelScene
            scene={activityFor(block)}
            size={128}
            accessibilityLabel="John in this block"
          />
        </View>

        <Section title="What John does">
          <View style={styles.chips}>
            {KINDS.map((kind) => {
              const active = block.kind === kind;
              return (
                <PressableScale
                  key={kind}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: active }}
                  onPress={() =>
                    setBlock({
                      ...block,
                      kind,
                      hobby: kind === 'hobby' ? (block.hobby ?? 'reading') : undefined,
                    })
                  }
                  style={[styles.chip, fieldStyle(colors, active)]}
                >
                  <AppText variant="label">{BLOCK_LABEL[kind]}</AppText>
                </PressableScale>
              );
            })}
          </View>
        </Section>

        {block.kind === 'hobby' ? (
          <Section title="Hobby">
            <View style={styles.chips}>
              {(Object.keys(HOBBY_LABEL) as Hobby[]).map((hobby) => {
                const owned = hobbies.includes(hobby);
                const active = block.hobby === hobby;
                return (
                  <PressableScale
                    key={hobby}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: active, disabled: !owned }}
                    accessibilityHint={owned ? undefined : 'Unlock it in the shop with Life Points'}
                    onPress={() => (owned ? setBlock({ ...block, hobby }) : router.push('/shop'))}
                    style={[styles.chip, fieldStyle(colors, active), !owned && styles.locked]}
                  >
                    <AppText variant="label">
                      {HOBBY_LABEL[hobby]}
                      {owned ? '' : ` · ${HOBBY_PRICES[hobby]} LP`}
                    </AppText>
                  </PressableScale>
                );
              })}
            </View>
          </Section>
        ) : null}

        <Section title="Time">
          <View style={styles.times}>
            <TimeStepper
              label="Starts"
              value={block.start}
              onChange={(start) => setBlock({ ...block, start })}
            />
            <TimeStepper
              label="Ends"
              value={block.end}
              onChange={(end) => setBlock({ ...block, end })}
            />
          </View>
        </Section>

        <Section title="Days">
          <View style={styles.week}>
            {WEEK.map((w) => {
              const active = selected.has(w.day);
              return (
                <PressableScale
                  key={w.day}
                  accessibilityRole="checkbox"
                  accessibilityLabel={w.long}
                  accessibilityState={{ checked: active }}
                  onPress={() => toggleDay(w.day)}
                  style={[styles.dayChip, fieldStyle(colors, active)]}
                >
                  <AppText variant="label" align="center">
                    {w.short}
                  </AppText>
                </PressableScale>
              );
            })}
          </View>
        </Section>

        <View style={[styles.toggle, fieldStyle(colors)]}>
          <View style={styles.toggleText}>
            <AppText variant="heading">Keep distractions away</AppText>
            <AppText variant="caption" tone="muted">
              Your distracting apps are blocked for the whole block.
            </AppText>
          </View>
          <Toggle
            accessibilityLabel="Keep distractions away"
            value={block.blocksDistractions}
            onValueChange={(blocksDistractions) => setBlock({ ...block, blocksDistractions })}
          />
        </View>

        {dayErrors.map((e) => (
          <AppText key={e.code} variant="caption" tone="danger">
            {ERROR_TEXT[e.code]}
          </AppText>
        ))}
        {overBudget ? (
          <AppText variant="caption" tone="danger">
            Screen Time allows {MAX_ACTIVITIES} blocking slots. Turn blocking off for another block
            first.
          </AppText>
        ) : null}
      </Screen>
    </>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <AppText variant="label" tone="secondary">
        {title}
      </AppText>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  preview: { alignSelf: 'center', borderRadius: radius.lg, overflow: 'hidden' },
  section: { gap: space.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  chip: { paddingHorizontal: space.md, paddingVertical: space.sm },
  locked: { opacity: 0.6 },
  times: { gap: space.sm },
  week: { flexDirection: 'row', gap: space.xs },
  dayChip: { flex: 1, paddingVertical: 10 },
  toggle: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: space.md,
    gap: space.md,
    borderRadius: radius.md,
  },
  toggleText: { flex: 1, gap: 2 },
});
