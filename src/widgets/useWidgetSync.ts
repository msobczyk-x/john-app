import { useEffect, useMemo } from 'react';

import { moodFromBudgets } from '@/domain/companion/mood';
import { BASELINE_DAYS, baselineDaysLeft } from '@/domain/usage/usage';
import { useProgress } from '@/features/progress/useProgress';
import { useTodayUsage } from '@/features/today/useTodayUsage';
import { useAppStore } from '@/stores/app-store';
import { useRuntimeStore } from '@/stores/runtime-store';

import CompanionWidget from './CompanionWidget';
import { widgetSnapshot } from './snapshot';

/** Pushes a fresh widget snapshot whenever what it shows changes. */
export function useWidgetSync() {
  const name = useAppStore((s) => s.companionName);
  const groups = useAppStore((s) => s.groups);
  const baselineStartedAt = useAppStore((s) => s.baselineStartedAt);
  const now = useRuntimeStore((s) => s.now);
  const usage = useTodayUsage(groups);
  const progress = useProgress();
  const streak = progress.streak.current;
  const level = progress.level.level;

  const snapshot = useMemo(
    () =>
      widgetSnapshot({
        name,
        mood: moodFromBudgets(usage.map((u) => u.progress)),
        streak,
        level,
        baselineDaysLeft: baselineDaysLeft(baselineStartedAt, now),
        baselineDays: BASELINE_DAYS,
        budgets: usage.map((u) => ({
          name: u.group.name,
          used: u.used,
          limit: u.group.dailyLimitMin,
        })),
      }),
    [name, usage, streak, level, baselineStartedAt, now],
  );
  const key = JSON.stringify(snapshot);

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
      CompanionWidget.updateSnapshot(JSON.parse(key));
    } catch (error) {
      console.warn('Widget update failed', error);
    }
  }, [key]);
}
