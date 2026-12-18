import { StyleSheet, View } from 'react-native';

import type { WishStatus } from '@/domain/life/story/wishes';
import { AppText, Card, Icon } from '@/ui/components';
import { iconFor } from '@/ui/icons';
import { radius, useTheme } from '@/ui/theme';

import { formatCoins } from './copy';

/** What John wishes for this week, and how close the user has brought him. */
export function WishCard({ status }: { status: WishStatus }) {
  const { colors } = useTheme();
  const { wish, target, progress, done } = status;
  const how = wish.how(target);
  const reward = `+${formatCoins(wish.lifePoints)} Life Points`;
  const line = done ? `Wish come true · ${reward}` : `${progress} of ${target} · ${reward}`;

  return (
    <View
      accessible
      accessibilityLabel={`John's wish: ${wish.want} ${done ? 'It came true.' : how} ${line}`}
    >
      <Card style={styles.card}>
        <View style={[styles.art, { backgroundColor: colors.raised }]}>
          <Icon name={iconFor(wish.id)} size={22} color={colors.accent} />
        </View>
        <View style={styles.text}>
          <AppText variant="caption" tone="muted">
            John&apos;s wish
          </AppText>
          <AppText variant="heading">{wish.want}</AppText>
          <AppText variant="caption" tone="secondary">
            {done ? 'You made it happen. He is so happy.' : how}
          </AppText>
          <View style={[styles.track, { backgroundColor: colors.raised }]}>
            <View
              style={[
                styles.fill,
                {
                  backgroundColor: colors.accent,
                  width: `${Math.round((progress / target) * 100)}%`,
                },
              ]}
            />
          </View>
          <AppText variant="caption" tone={done ? 'accent' : 'muted'} style={styles.tabular}>
            {line}
          </AppText>
        </View>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  art: {
    width: 56,
    height: 56,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1, gap: 4 },
  track: { height: 6, borderRadius: radius.pill, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: radius.pill },
  tabular: { fontVariant: ['tabular-nums'] },
});
