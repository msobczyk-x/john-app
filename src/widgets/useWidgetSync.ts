import { Paths } from 'expo-file-system';
import { useEffect } from 'react';
import { Platform } from 'react-native';

import { activityChanges } from '@/domain/life/schedule';
import { useLife } from '@/features/life/useLife';
import { APP_GROUP } from '@/screentime/shieldImages';
import { useAppStore } from '@/stores/app-store';
import { useRuntimeStore } from '@/stores/runtime-store';

import CompanionWidget from './CompanionWidget';
import { widgetSnapshot } from './snapshot';

function containerUri(): string | null {
  if (Platform.OS !== 'ios') return null;
  return Paths.appleSharedContainers[APP_GROUP]?.uri ?? null;
}

/**
 * Schedules one widget entry per block boundary for the next two days, so
 * John's activity on the home screen keeps up with the clock while the app is
 * closed.
 */
export function useWidgetSync() {
  const day = useAppStore((s) => s.day);
  const now = useRuntimeStore((s) => s.now);
  const { streak, wallet } = useLife();
  const input = { day, streak, money: wallet.money, containerUri: containerUri() };
  const entries = activityChanges(day, now).map((at) => ({
    date: new Date(at),
    props: widgetSnapshot(input, at),
  }));
  const key = JSON.stringify(entries);

  // The layout ships with the JS bundle (and so with OTA updates); redraw once
  // per launch so a new layout shows even when the data has not changed.
  useEffect(() => {
    try {
      CompanionWidget.reload();
    } catch (error) {
      console.warn('Widget reload failed', error);
    }
  }, []);

  useEffect(() => {
    try {
      const parsed = JSON.parse(key) as { date: string; props: never }[];
      CompanionWidget.updateTimeline(
        parsed.map((e) => ({ date: new Date(e.date), props: e.props })),
      );
    } catch (error) {
      console.warn('Widget update failed', error);
    }
  }, [key]);
}
