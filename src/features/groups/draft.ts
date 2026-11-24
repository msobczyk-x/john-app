import type { AppGroup } from '@/domain/groups/types';
import { GROUP_PRESETS } from '@/domain/groups/types';
import { newId } from '@/stores/app-store';

export function draftGroup(preset = GROUP_PRESETS[0]): AppGroup {
  const id = newId();
  return {
    id,
    selectionId: `group-${id}`,
    schedules: [],
    enabled: true,
    createdAt: Date.now(),
    ...preset,
  };
}
