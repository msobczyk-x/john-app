import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import ExpoScreenTime from 'expo-screen-time';
import { useState } from 'react';
import { Alert } from 'react-native';

import { activityCount, MAX_ACTIVITIES, validateGroups } from '@/domain/groups/activities';
import { draftGroup } from '@/features/groups/draft';
import { GroupForm } from '@/features/groups/GroupForm';
import { useAppStore } from '@/stores/app-store';
import { AppText, Button, Screen } from '@/ui/components';

export default function GroupEditor() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const groups = useAppStore((s) => s.groups);
  const upsertGroup = useAppStore((s) => s.upsertGroup);
  const removeGroup = useAppStore((s) => s.removeGroup);
  const existing = groups.find((g) => g.id === id);
  const [group, setGroup] = useState(() => existing ?? draftGroup());
  const [empty, setEmpty] = useState(!existing);

  const others = groups.filter((g) => g.id !== group.id);
  const overBudget = activityCount([...others, group]) > MAX_ACTIVITIES;
  const errors = validateGroups([group]);

  const save = () => {
    upsertGroup(group);
    router.back();
  };

  const remove = () =>
    Alert.alert('Remove the distraction list?', 'Nothing is blocked until you choose apps again.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => {
          removeGroup(group.id);
          ExpoScreenTime.deleteSelection(group.selectionId).catch(() => {});
          router.back();
        },
      },
    ]);

  return (
    <>
      <Stack.Screen options={{ title: 'Distracting apps' }} />
      <Screen
        footer={
          <>
            <Button
              label="Save"
              disabled={empty || overBudget || errors.length > 0}
              onPress={save}
            />
            {existing ? <Button variant="ghost" label="Remove" onPress={remove} /> : null}
          </>
        }
      >
        <GroupForm group={group} onChange={setGroup} onSelectionEmptyChange={setEmpty} />
        {overBudget ? (
          <AppText variant="caption" tone="danger">
            That would need more than {MAX_ACTIVITIES} Screen Time slots. Remove a blocking day
            block first.
          </AppText>
        ) : null}
      </Screen>
    </>
  );
}
