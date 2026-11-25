import { Alert, Share, StyleSheet } from 'react-native';

import { backend } from '@/backend';
import type { Progress } from '@/domain/gamification/progress';
import { rollingBaseline } from '@/domain/life/baseline';
import { formatReport, validationReport } from '@/domain/life/metrics';
import { useAppStore } from '@/stores/app-store';
import { useRuntimeStore } from '@/stores/runtime-store';
import { AppText, Button, Card } from '@/ui/components';
import { space } from '@/ui/theme';

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Opt-in results for the TestFlight study. Nothing leaves the phone unless the
 * user taps Share and picks where to send it.
 */
export function ShareResultsCard({ progress }: { progress: Progress }) {
  const groups = useAppStore((s) => s.groups);
  const day = useAppStore((s) => s.day);
  const startedAt = useAppStore((s) => s.baselineStartedAt);
  const now = useRuntimeStore((s) => s.now);

  const share = async () => {
    try {
      const list = groups[0];
      const blockingBlocks = day.filter((b) => b.blocksDistractions).length;
      const sessions = await backend().appSessions.list({ since: now - 28 * DAY_MS });
      const report = validationReport({
        summaries: progress.summaries,
        baseline: progress.baseline,
        rolling: rollingBaseline(progress.summaries),
        sessions,
        restrictions: {
          active: !!list?.enabled && blockingBlocks > 0,
          blockingBlocks,
          freeTimeLimitMin: list?.dailyLimitMin ?? null,
        },
        bestStreak: progress.streak.best,
        startedAt: startedAt ?? now,
        now,
      });
      await Share.share({ message: formatReport(report) });
    } catch (error) {
      Alert.alert('Could not prepare your results', String(error));
    }
  };

  return (
    <Card style={styles.card}>
      <AppText variant="heading">Share your results</AppText>
      <AppText variant="caption" tone="muted">
        Helping test john.? Send your numbers to the team: time reclaimed, whether blocking is still
        on, and minutes spent in this app. Nothing is sent unless you tap Share.
      </AppText>
      <Button variant="secondary" label="Share" onPress={share} />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: space.sm },
});
