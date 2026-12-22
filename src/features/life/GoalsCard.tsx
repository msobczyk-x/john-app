import { StyleSheet, View } from 'react-native';

import {
  FINAL_MILESTONE,
  type GoalPause,
  type GoalProgress,
  GOALS,
  MILESTONES,
} from '@/domain/life/goals';
import { BLOCK_LABEL } from '@/domain/life/schedule';
import { AppText, Card, Icon } from '@/ui/components';
import { iconFor } from '@/ui/icons';
import { radius, space, useTheme } from '@/ui/theme';

import { GOAL_DAYS, plural } from './copy';

const PAUSED: Record<GoalPause, (p: GoalProgress) => string> = {
  settling: () => 'Starts counting next week',
  'picked-late': () => 'Starts counting on Monday',
  'days-off': () => 'Days off this week',
  'no-time': (p) => {
    const block = GOALS[p.goal].block;
    return `No ${block ? BLOCK_LABEL[block].toLowerCase() : ''} time in John's day`;
  },
};

function weekLine(p: GoalProgress): string {
  const { week } = p;
  if (!week) return PAUSED[p.paused ?? 'settling'](p);
  const [one, many] = GOAL_DAYS[p.goal];
  if (week.metOn) return `Kept this week · ${plural(week.kept, one, many)}`;
  return `${week.kept} of ${plural(week.target, one, many)} this week`;
}

function pathLine({ keptWeeks, next }: GoalProgress): string {
  if (next === null) return `Journey complete · ${plural(keptWeeks, 'kept week')}`;
  return `${plural(keptWeeks, 'kept week')} · next milestone at ${next}`;
}

/** Four steps, one per kept week; the milestone weeks stand a little taller. */
function PathBar({ keptWeeks }: { keptWeeks: number }) {
  const { colors } = useTheme();
  return (
    <View style={styles.path}>
      {Array.from({ length: FINAL_MILESTONE }, (_, i) => (
        <View
          key={i}
          style={[
            styles.step,
            MILESTONES.includes(i + 1) && styles.milestone,
            { backgroundColor: i < keptWeeks ? colors.accent : colors.raised },
          ]}
        />
      ))}
    </View>
  );
}

function GoalRow({ progress, settling }: { progress: GoalProgress; settling: boolean }) {
  const { colors } = useTheme();
  const { title } = GOALS[progress.goal];
  const week = settling ? 'Starts counting once John has settled in' : weekLine(progress);
  const path = settling ? null : pathLine(progress);
  return (
    <View
      style={styles.row}
      accessible
      accessibilityLabel={[title, week, path].filter(Boolean).join('. ') + '.'}
    >
      <View style={[styles.iconTile, { backgroundColor: colors.raised }]}>
        <Icon name={iconFor(progress.goal)} size={20} color={colors.accent} />
      </View>
      <View style={styles.text}>
        <AppText variant="heading">{title}</AppText>
        <AppText variant="caption" tone={progress.week?.metOn ? 'accent' : 'secondary'}>
          {week}
        </AppText>
        {path === null ? null : (
          <>
            <PathBar keptWeeks={progress.keptWeeks} />
            <AppText variant="caption" tone="muted" style={styles.tabular}>
              {path}
            </AppText>
          </>
        )}
      </View>
    </View>
  );
}

/** The user's goals with John: this week's kept days and the path of kept weeks. */
export function GoalsCard({ goals, settling }: { goals: GoalProgress[]; settling: boolean }) {
  return (
    <Card style={styles.card}>
      <View>
        <AppText variant="heading">Our goals</AppText>
        <AppText variant="caption" tone="muted">
          John follows these with you. A missed week costs nothing.
        </AppText>
      </View>
      {goals.map((g) => (
        <GoalRow key={g.goal} progress={g} settling={settling} />
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: space.md },
  row: { flexDirection: 'row', gap: 12 },
  iconTile: {
    width: 40,
    height: 40,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1, gap: 4 },
  path: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  step: { flex: 1, height: 6, borderRadius: radius.pill },
  milestone: { height: 10 },
  tabular: { fontVariant: ['tabular-nums'] },
});
