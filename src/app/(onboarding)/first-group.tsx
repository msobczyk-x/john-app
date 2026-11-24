import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { GROUP_PRESETS } from '@/domain/groups/types';
import { draftGroup } from '@/features/groups/draft';
import { GroupForm } from '@/features/groups/GroupForm';
import { useAppStore } from '@/stores/app-store';
import { AppText, Button, PressableScale, Screen } from '@/ui/components';
import { fieldStyle, space, useTheme } from '@/ui/theme';

export default function FirstGroup() {
  const router = useRouter();
  const { colors } = useTheme();
  const upsertGroup = useAppStore((s) => s.upsertGroup);
  const completeOnboarding = useAppStore((s) => s.completeOnboarding);
  const [group, setGroup] = useState(() => draftGroup());
  const [empty, setEmpty] = useState(true);

  const finish = () => {
    upsertGroup(group);
    completeOnboarding(Date.now());
    router.replace('/');
  };

  return (
    <Screen
      padTop
      footer={
        <Button
          label="Start my baseline week"
          disabled={empty || !group.name.trim()}
          onPress={finish}
        />
      }
    >
      <AppText variant="title">Your first limit</AppText>
      <AppText variant="body" tone="secondary">
        For the next 7 days nothing gets blocked. We just learn your habits so we can show real
        progress afterwards.
      </AppText>
      <View style={styles.presets}>
        {GROUP_PRESETS.map((p) => {
          const active = p.name === group.name;
          return (
            <PressableScale
              key={p.name}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => setGroup({ ...group, ...p })}
              style={[styles.preset, fieldStyle(colors, active)]}
            >
              <AppText variant="heading">
                {p.emoji} {p.name}
              </AppText>
            </PressableScale>
          );
        })}
      </View>
      <GroupForm group={group} onChange={setGroup} onSelectionEmptyChange={setEmpty} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  presets: { flexDirection: 'row', gap: space.sm, flexWrap: 'wrap' },
  preset: {
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
  },
});
