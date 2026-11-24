import ExpoScreenTime, { ActivityPicker, type SelectionMetadata } from 'expo-screen-time';
import { useEffect, useEffectEvent, useState } from 'react';
import { Modal, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText, Button, PressableScale } from '@/ui/components';
import { radius, space, useTheme } from '@/ui/theme';

function describe(meta: SelectionMetadata | null): string {
  if (!meta) return 'No apps chosen yet';
  const parts = [
    meta.applicationCount &&
      `${meta.applicationCount} app${meta.applicationCount === 1 ? '' : 's'}`,
    meta.categoryCount && `${meta.categoryCount} categor${meta.categoryCount === 1 ? 'y' : 'ies'}`,
    meta.webDomainCount && `${meta.webDomainCount} site${meta.webDomainCount === 1 ? '' : 's'}`,
  ].filter(Boolean);
  return parts.length ? parts.join(' · ') : 'No apps chosen yet';
}

export function isSelectionEmpty(meta: SelectionMetadata | null): boolean {
  return !meta || meta.applicationCount + meta.categoryCount + meta.webDomainCount === 0;
}

type Props = {
  selectionId: string;
  onChange?: (meta: SelectionMetadata | null) => void;
};

export function AppsPickerField({ selectionId, onChange }: Props) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  const [meta, setMeta] = useState<SelectionMetadata | null>(null);

  const notify = useEffectEvent((m: SelectionMetadata | null) => onChange?.(m));

  const reload = async () => {
    const m = await ExpoScreenTime.getSelectionMetadata(selectionId);
    setMeta(m);
    onChange?.(m);
  };

  useEffect(() => {
    let alive = true;
    ExpoScreenTime.getSelectionMetadata(selectionId).then((m) => {
      if (!alive) return;
      setMeta(m);
      notify(m);
    });
    return () => {
      alive = false;
    };
  }, [selectionId]);

  // The native picker writes the selection itself; re-read it on close so the
  // summary is right even if a change event was missed.
  const close = () => {
    setOpen(false);
    reload();
  };

  return (
    <>
      <PressableScale
        accessibilityRole="button"
        accessibilityLabel="Choose apps"
        onPress={() => setOpen(true)}
        style={[styles.field, { borderColor: colors.accentSoft, backgroundColor: colors.card }]}
      >
        <View style={{ flex: 1 }}>
          <AppText variant="heading">Apps</AppText>
          <AppText variant="caption" tone="muted">
            {describe(meta)}
          </AppText>
        </View>
        <AppText variant="heading" tone="accent">
          Choose
        </AppText>
      </PressableScale>

      <Modal
        visible={open}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={close}
      >
        <View
          style={[
            styles.sheet,
            { backgroundColor: colors.surface, paddingBottom: insets.bottom + space.md },
          ]}
        >
          <ActivityPicker
            selectionId={selectionId}
            headerText="Pick the apps that pull you in"
            style={styles.picker}
            onSelectionChange={(e) => {
              setMeta(e.nativeEvent.metadata);
              onChange?.(e.nativeEvent.metadata);
            }}
          />
          <Button label="Done" onPress={close} />
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.md,
    borderRadius: radius.md,
    borderWidth: 1.5,
  },
  sheet: { flex: 1, padding: space.md, gap: space.md },
  picker: { flex: 1 },
});
