import { StyleSheet, View } from 'react-native';

import type { Career } from '@/domain/life/career';
import { HOBBY_LEVELS, type HobbyMastery } from '@/domain/life/mastery';
import { HOBBIES, type Hobby } from '@/domain/life/schedule';
import { formatMinutes, HOBBY_LABEL } from '@/features/life/copy';
import { AppText, Card, Icon } from '@/ui/components';
import { iconFor, type IconName, icons } from '@/ui/icons';
import { radius, space, useTheme } from '@/ui/theme';

type Props = { career: Career; mastery: Partial<Record<Hobby, HobbyMastery>> };

/** Share of the way from `from` to `to` hours; full once there is no next step. */
function share(hours: number, from: number, to: number | undefined): number {
  if (to === undefined) return 1;
  return Math.min(1, Math.max(0, (hours - from) / (to - from)));
}

const levelStart = (level: number) => HOBBY_LEVELS.find((l) => l.level === level)?.hours ?? 0;

/** John's rank and each hobby's level, with how far the next one is. */
export function LifeSkillsCard({ career, mastery }: Props) {
  const { rank, hours, next } = career;
  const careerLine = next
    ? `${formatMinutes((next.hours - hours) * 60)} of calm work to ${next.title}`
    : 'Top of the ladder';
  const hobbies = HOBBIES.flatMap((h) => {
    const m = mastery[h];
    return m ? [{ hobby: h, m }] : [];
  });

  return (
    <Card style={styles.card}>
      <AppText variant="label" tone="secondary">
        John&apos;s life
      </AppText>
      <Row
        icon={icons.briefcase}
        title={rank.title}
        line={careerLine}
        progress={share(hours, rank.hours, next?.hours)}
      />
      {hobbies.map(({ hobby, m }) => (
        <Row
          key={hobby}
          icon={iconFor(hobby)}
          title={`${HOBBY_LABEL[hobby]} · ${m.title}`}
          line={
            m.next
              ? `${formatMinutes((m.next.hours - m.hours) * 60)} to ${m.next.title}`
              : 'Mastered'
          }
          progress={share(m.hours, levelStart(m.level), m.next?.hours)}
        />
      ))}
      <AppText variant="caption" tone="muted">
        Calm workdays, with nothing unlocked, move John up at work. Hobby time on days you keep the
        free-time limit makes him better at it.
      </AppText>
    </Card>
  );
}

function Row({
  icon,
  title,
  line,
  progress,
}: {
  icon: IconName;
  title: string;
  line: string;
  progress: number;
}) {
  const { colors } = useTheme();
  return (
    <View style={styles.row} accessible accessibilityLabel={`${title}. ${line}`}>
      <View style={[styles.art, { backgroundColor: colors.raised }]}>
        <Icon name={icon} size={20} color={colors.accent} />
      </View>
      <View style={styles.text}>
        <AppText variant="heading">{title}</AppText>
        <View style={[styles.track, { backgroundColor: colors.raised }]}>
          <View
            style={[
              styles.fill,
              { backgroundColor: colors.accent, width: `${Math.round(progress * 100)}%` },
            ]}
          />
        </View>
        <AppText variant="caption" tone="muted" style={styles.tabular}>
          {line}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: space.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  art: {
    width: 40,
    height: 40,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1, gap: 4 },
  track: { height: 6, borderRadius: radius.pill, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: radius.pill },
  tabular: { fontVariant: ['tabular-nums'] },
});
