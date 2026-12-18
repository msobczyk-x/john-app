import { FlatList, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ACHIEVEMENTS } from '@/domain/gamification/achievements';
import { storyByDay } from '@/domain/life/story/story';
import type { LifeEvent } from '@/domain/life/story/types';
import { WISHES } from '@/domain/life/story/wishes';
import { formatCoins, formatStoryDay } from '@/features/life/copy';
import { useLife } from '@/features/life/useLife';
import { AppText, Card, Icon } from '@/ui/components';
import { iconFor } from '@/ui/icons';
import { PixelScene } from '@/ui/pixel/PixelScene';
import { radius, space, useTheme } from '@/ui/theme';

/** John's days, newest first, as his diary tells them. Opened from Home. */
export default function Diary() {
  const insets = useSafeAreaInsets();
  const life = useLife();
  const days = storyByDay(life.story);

  return (
    <FlatList
      data={days}
      keyExtractor={(d) => d.day}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + space.xl }]}
      renderItem={({ item }) => <DayEntry day={item.day} events={item.events} />}
      ListEmptyComponent={
        <Card>
          <AppText variant="heading">The first page is blank</AppText>
          <AppText variant="body" tone="secondary">
            John writes in his diary when a day ends. Come back tomorrow to read about his first
            day.
          </AppText>
        </Card>
      }
    />
  );
}

function DayEntry({ day, events }: { day: string; events: LifeEvent[] }) {
  const { colors } = useTheme();
  const moments = events.flatMap((e) => (e.kind === 'moment' ? [e] : []));
  const achievements = events.flatMap((e) =>
    e.kind === 'achievement' ? ACHIEVEMENTS.filter((a) => a.id === e.achievementId) : [],
  );
  const wishes = events.flatMap((e) =>
    e.kind === 'wish' ? WISHES.filter((w) => w.id === e.wish).map((w) => ({ e, w })) : [],
  );

  return (
    <Card style={styles.entry}>
      <View style={styles.header}>
        {moments[0] ? (
          <View style={[styles.art, { backgroundColor: colors.raised }]}>
            <PixelScene scene={moments[0].activity} size={64} />
          </View>
        ) : null}
        <View style={styles.text}>
          <AppText variant="label" tone="secondary">
            {formatStoryDay(day)}
          </AppText>
          {moments.map((m) => (
            <AppText key={m.id} variant="body">
              {m.text}
            </AppText>
          ))}
        </View>
      </View>
      {wishes.map(({ e, w }) => (
        <View
          key={e.id}
          style={styles.achievement}
          accessible
          accessibilityLabel={`Wish come true: ${w.want} Plus ${e.lifePoints} Life Points`}
        >
          <Icon name={iconFor(w.id)} size={18} color={colors.accent} />
          <AppText variant="caption" tone="secondary" style={styles.wish}>
            Wish come true: {w.want} +{formatCoins(e.lifePoints)} Life Points
          </AppText>
        </View>
      ))}
      {achievements.map((a) => (
        <View
          key={a.id}
          style={styles.achievement}
          accessible
          accessibilityLabel={`Achievement: ${a.title}`}
        >
          <Icon name={iconFor(a.id)} size={18} color={colors.accent} />
          <AppText variant="caption" tone="secondary">
            {a.title}
          </AppText>
        </View>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  list: { padding: space.md, gap: space.md },
  entry: { gap: space.sm },
  header: { flexDirection: 'row', gap: 12 },
  art: { borderRadius: radius.sm, overflow: 'hidden', alignSelf: 'flex-start' },
  text: { flex: 1, gap: 4 },
  achievement: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  wish: { flex: 1 },
});
