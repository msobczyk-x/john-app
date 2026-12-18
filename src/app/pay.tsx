import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { rankById } from '@/domain/life/career';
import { payBreakdown } from '@/domain/life/economy';
import { HAPPINESS_FLOOR, happinessBreakdown } from '@/domain/life/happiness';
import { baselineDaysLeft } from '@/domain/usage/usage';
import { formatCoins, formatMinutes, MOOD_LABEL, plural } from '@/features/life/copy';
import { useLife } from '@/features/life/useLife';
import { useProgress } from '@/features/progress/useProgress';
import { useAppStore } from '@/stores/app-store';
import { useRuntimeStore } from '@/stores/runtime-store';
import { AppText, Icon } from '@/ui/components';
import { icons } from '@/ui/icons';
import { space, useTheme } from '@/ui/theme';

/** How today's pay and John's happiness are worked out, opened from Home. */
export default function PaySheet() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const life = useLife();
  const progress = useProgress();
  const now = useRuntimeStore((s) => s.now);
  const startedAt = useAppStore((s) => s.baselineStartedAt);
  const today = life.today;
  const summary = progress.summaries.at(-1);
  const settling = baselineDaysLeft(startedAt, now) > 0;
  const mood = happinessBreakdown(progress.summaries);
  const b = today ? payBreakdown(today) : null;

  return (
    <View style={[styles.root, { paddingBottom: insets.bottom + space.md }]}>
      <View style={styles.section}>
        <AppText variant="label" tone="secondary">
          Today&apos;s pay so far
        </AppText>
        {b && today ? (
          <>
            <Row
              label={`${formatMinutes(today.workHours * 60)} of work`}
              value={formatCoins(b.base)}
            />
            {b.raiseBonus > 0 ? (
              <Row
                label={`${rankById(today.rank).title} raise · +${b.raisePct}%`}
                value={`+${formatCoins(b.raiseBonus)}`}
              />
            ) : null}
            <Row
              label={
                settling
                  ? 'Cutting back · starts after settling in'
                  : `Cutting back · +${b.improvementPct}%`
              }
              value={`+${formatCoins(b.improvementBonus)}`}
            />
            <Row
              label={`${today.streak}-day streak · +${b.streakPct}%`}
              value={`+${formatCoins(b.streakBonus)}`}
            />
            {b.bonusLost > 0 ? (
              <Row
                label={`Bonus trimmed by ${plural(summary?.unlocks ?? 0, 'unlock')}`}
                value={`−${formatCoins(b.bonusLost)}`}
              />
            ) : null}
            <View style={[styles.total, { borderTopColor: colors.hairline }]}>
              <Row label="John gets" value={formatCoins(b.total)} strong />
            </View>
            <AppText variant="caption" tone="muted">
              Less time in distracting apps and a longer streak raise the bonus. Unlocks only trim
              the bonus, never the base pay or John&apos;s raise.
            </AppText>
          </>
        ) : (
          <AppText variant="body" tone="secondary">
            Nothing yet today.
          </AppText>
        )}
      </View>

      <View style={styles.section}>
        <View style={styles.moodRow}>
          <Icon name={icons.heart} size={18} color={colors.accent} />
          <AppText variant="label" tone="secondary">
            Happiness · {MOOD_LABEL[life.mood]} ({life.happiness})
          </AppText>
        </View>
        {mood.days === 0 ? (
          <AppText variant="body" tone="secondary">
            John starts out happy. After settling in, his mood follows your week.
          </AppText>
        ) : (
          <>
            <Row
              label="Free-time limit kept"
              value={`${mood.limitKeptDays} of ${mood.days} days`}
            />
            <Row label="Days without unlocks" value={`${mood.calmDays} of ${mood.days} days`} />
          </>
        )}
        <AppText variant="caption" tone="muted">
          Happiness looks at the last 7 days. It never drops below {HAPPINESS_FLOOR}: a rough week
          leaves John content, not sad.
        </AppText>
      </View>
    </View>
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <View style={styles.row} accessible accessibilityLabel={`${label}: ${value}`}>
      <AppText variant={strong ? 'heading' : 'body'} tone={strong ? 'default' : 'secondary'}>
        {label}
      </AppText>
      <AppText variant={strong ? 'heading' : 'body'} style={styles.tabular}>
        {value}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { padding: space.lg, gap: space.lg },
  section: { gap: space.sm },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: space.md },
  total: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: space.sm },
  moodRow: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  tabular: { fontVariant: ['tabular-nums'] },
});
