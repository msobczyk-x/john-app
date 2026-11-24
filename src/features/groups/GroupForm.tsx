import { StyleSheet, Switch, TextInput, View } from 'react-native';

import { BEDTIME_PRESET, type AppGroup } from '@/domain/groups/types';
import { AppText, PressableScale } from '@/ui/components';
import { radius, space, useTheme } from '@/ui/theme';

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

  return (
    <View style={styles.form}>
      <Section title="Name">
        <TextInput
          value={group.name}
          onChangeText={(name) => onChange({ ...group, name })}
          placeholder="e.g. Social"
          placeholderTextColor={colors.inkMuted}
          maxLength={24}
          style={[
            styles.input,
            { color: colors.ink, backgroundColor: colors.card, borderColor: colors.accentSoft },
          ]}
        />
        <View style={styles.emojis}>
          {EMOJIS.map((emoji) => (
            <PressableScale
              key={emoji}
              accessibilityRole="button"
              accessibilityLabel={`Icon ${emoji}`}
              accessibilityState={{ selected: group.emoji === emoji }}
              onPress={() => onChange({ ...group, emoji })}
              pressedScale={0.85}
              style={[
                styles.emoji,
                {
                  backgroundColor: group.emoji === emoji ? colors.accentSoft : colors.card,
                },
              ]}
            >
              <AppText variant="title">{emoji}</AppText>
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

      <View style={[styles.toggle, { backgroundColor: colors.card }]}>
        <View style={{ flex: 1 }}>
          <AppText variant="heading">Bedtime lock</AppText>
          <AppText variant="caption" tone="muted">
            Blocked 23:00–07:00 every night
          </AppText>
        </View>
        <Switch
          value={bedtime}
          trackColor={{ true: colors.accent }}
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
      <AppText variant="caption" tone="muted" style={styles.sectionTitle}>
        {title.toUpperCase()}
      </AppText>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: space.lg },
  section: { gap: space.sm },
  sectionTitle: { letterSpacing: 0.6 },
  input: {
    fontSize: 17,
    borderWidth: 1.5,
    borderRadius: radius.md,
    paddingHorizontal: space.md,
    paddingVertical: space.sm + 4,
  },
  emojis: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  emoji: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggle: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: space.md,
    borderRadius: radius.md,
    gap: space.md,
  },
});
