import { StyleSheet, View } from 'react-native';

import type { AppGroup } from '@/domain/groups/types';
import { AppText } from '@/ui/components';
import { space } from '@/ui/theme';

import { AppsPickerField, isSelectionEmpty } from './AppsPickerField';
import { FrictionPicker } from './FrictionPicker';
import { LimitStepper } from './LimitStepper';

type Props = {
  group: AppGroup;
  onChange: (group: AppGroup) => void;
  onSelectionEmptyChange?: (empty: boolean) => void;
};

/** The distraction list: which apps, how much free time a day, and how hard unlocking is. */
export function GroupForm({ group, onChange, onSelectionEmptyChange }: Props) {
  return (
    <View style={styles.form}>
      <AppsPickerField
        selectionId={group.selectionId}
        onChange={(meta) => onSelectionEmptyChange?.(isSelectionEmpty(meta))}
      />

      <Section title="Free screen time">
        <LimitStepper
          value={group.dailyLimitMin}
          onChange={(dailyLimitMin) => onChange({ ...group, dailyLimitMin })}
        />
      </Section>

      <Section title="When you need access">
        <FrictionPicker
          value={group.friction}
          onChange={(friction) => onChange({ ...group, friction })}
        />
      </Section>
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
});
