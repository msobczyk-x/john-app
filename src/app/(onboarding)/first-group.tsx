import { useRouter } from 'expo-router';
import { useState } from 'react';

import { draftGroup } from '@/features/groups/draft';
import { GroupForm } from '@/features/groups/GroupForm';
import { useAppStore } from '@/stores/app-store';
import { AppText, Button, Screen } from '@/ui/components';

export default function FirstGroup() {
  const router = useRouter();
  const upsertGroup = useAppStore((s) => s.upsertGroup);
  const [group, setGroup] = useState(() => draftGroup());
  const [empty, setEmpty] = useState(true);

  const finish = () => {
    upsertGroup(group);
    router.push('/your-day');
  };

  return (
    <Screen padTop footer={<Button label="Continue" disabled={empty} onPress={finish} />}>
      <AppText variant="title">What pulls you away?</AppText>
      <AppText variant="body" tone="secondary">
        Pick the apps you lose time in. Set how much free screen time you want a day; during work
        and sleep they stay locked.
      </AppText>
      <GroupForm group={group} onChange={setGroup} onSelectionEmptyChange={setEmpty} />
    </Screen>
  );
}
