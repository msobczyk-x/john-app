import { useRouter } from 'expo-router';
import { useState } from 'react';

import { draftGroup } from '@/features/groups/draft';
import { GroupForm } from '@/features/groups/GroupForm';
import { useAppStore } from '@/stores/app-store';
import { AppText, Button, Screen } from '@/ui/components';

export default function FirstGroup() {
  const router = useRouter();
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
      footer={<Button label="Start my baseline week" disabled={empty} onPress={finish} />}
    >
      <AppText variant="title">What pulls you away?</AppText>
      <AppText variant="body" tone="secondary">
        Pick the apps you lose time in. For the next 7 days nothing gets blocked: John learns your
        rhythm so he can reward real progress afterwards.
      </AppText>
      <GroupForm group={group} onChange={setGroup} onSelectionEmptyChange={setEmpty} />
    </Screen>
  );
}
