import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { BEDTIME_PRESET, type AppGroup } from '@/domain/groups/types';
import { AppText, PressableScale, Toggle } from '@/ui/components';
import { fieldStyle, radius, space, useTheme } from '@/ui/theme';

import { AppsPickerField, isSelectionEmpty } from './AppsPickerField';
import { FrictionPicker } from './FrictionPicker';
import { LimitStepper } from './LimitStepper';

const EMOJIS = ['💬', '🎬', '🎮', '🛍️', '📰', '📸', '🎵', '💼'];
const BEDTIME_ID = 'bedtime';

type Props = {
  group: AppGroup;
  onChange: (group: AppGroup) => void;
  onSelectionEmptyChange?: (empty: boolean) => void;
};

export function GroupForm({ group, onChange, onSelectionEmptyChange }: Props) {
  const { colors } = useTheme();
  const bedtime = group.schedules.some((s) => s.id === BEDTIME_ID);
  const [rowWidth, setRowWidth] = useState(0);
  // All icons share one row; cells shrink on narrow phones instead of wrapping one onto a new line.
  const cell = Math.max(
    0,
    Math.min(48, (rowWidth - space.xs * (EMOJIS.length - 1)) / EMOJIS.length),
  );

  return (
    <View style={styles.form}>
      <Section title="Name">
        <TextInput
          value={group.name}
          onChangeText={(name) => onChange({ ...group, name })}
          placeholder="e.g. Social"
          placeholderTextColor={colors.inkMuted}
          maxLength={24}
          style={[styles.input, fieldStyle(colors), { color: colors.ink }]}
        />
        <View style={styles.emojis} onLayout={(e) => setRowWidth(e.nativeEvent.layout.width)}>
          {EMOJIS.map((emoji) => (
            <PressableScale
              key={emoji}
              accessibilityRole="button"
              accessibilityLabel={`Icon ${emoji}`}
              accessibilityState={{ selected: group.emoji === emoji }}
              onPress={() => onChange({ ...group, emoji })}
              style={[
                styles.emoji,
                { width: cell, height: cell },
                fieldStyle(colors, group.emoji === emoji),
                styles.emojiRadius,
              ]}
            >
              <AppText variant="heading" style={styles.emojiGlyph}>
                {emoji}
              </AppText>
            </PressableScale>
          ))}
        </View>
      </Section>

      <AppsPickerField
        selectionId={group.selectionId}
        onChange={(meta) => onSelectionEmptyChange?.(isSelectionEmpty(meta))}
      />

      <Section title="Daily limit">
        <LimitStepper
          value={group.dailyLimitMin}
          onChange={(dailyLimitMin) => onChange({ ...group, dailyLimitMin })}
        />
      </Section>

      <Section title="When the limit is reached">
        <FrictionPicker
          value={group.friction}
          onChange={(friction) => onChange({ ...group, friction })}
        />
      </Section>

      <View style={[styles.toggle, fieldStyle(colors), styles.toggleRadius]}>
        <View style={{ flex: 1 }}>
          <AppText variant="heading">Bedtime lock</AppText>
          <AppText variant="caption" tone="muted">
            Blocked 23:00–07:00 every night
          </AppText>
        </View>
        <Toggle
          value={bedtime}
          onValueChange={(on) =>
            onChange({
              ...group,
              schedules: on
                ? [...group.schedules, { id: BEDTIME_ID, ...BEDTIME_PRESET }]
                : group.schedules.filter((s) => s.id !== BEDTIME_ID),
            })
          }
        />
      </View>
    </View>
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
  form: { gap: space.lg },
  section: { gap: space.sm },
  input: {
    fontSize: 17,
    paddingHorizontal: space.md,
    paddingVertical: 12,
  },
  emojis: { flexDirection: 'row', gap: space.xs },
  emoji: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggle: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: space.md,
    gap: space.md,
  },
  toggleRadius: { borderRadius: radius.md },
  emojiRadius: { borderRadius: radius.sm },
  emojiGlyph: { fontSize: 22, lineHeight: 28 },
});
