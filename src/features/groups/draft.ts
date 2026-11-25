import type { AppGroup } from '@/domain/groups/types';
import { newId } from '@/stores/app-store';

/** The distraction list: the apps John's day keeps away. */
export function draftGroup(): AppGroup {
  const id = newId();
  return {
    id,
    name: 'Distractions',
    emoji: '',
    selectionId: `group-${id}`,
    dailyLimitMin: 60,
    friction: 'soft',
    schedules: [],
    enabled: true,
    createdAt: Date.now(),
  };
}
