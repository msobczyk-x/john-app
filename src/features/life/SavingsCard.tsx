import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import type { SavingsGoal } from '@/domain/life/shop';
import { AppText, Card, PressableScale } from '@/ui/components';
import { PixelSprite } from '@/ui/pixel/PixelSprite';
import { itemSprite } from '@/ui/pixel/room';
import { radius, useTheme } from '@/ui/theme';

import { formatCoins } from './copy';

/** The next thing John can save up for, so each payday has something to aim at. */
export function SavingsCard({ goal, money }: { goal: SavingsGoal; money: number }) {
  const router = useRouter();
  const { colors } = useTheme();
  const sprite = itemSprite(goal.item.id);
  const status = goal.affordable
    ? 'Ready to buy'
    : `${formatCoins(money)} of ${formatCoins(goal.item.price)} coins`;

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={`Saving for ${goal.item.name}, ${status}. Open the shop`}
      pressedScale={0.98}
      onPress={() => router.push('/shop')}
    >
      <Card style={styles.card}>
        <View style={[styles.art, { backgroundColor: colors.raised }]}>
          {sprite ? <PixelSprite sprite={sprite} box={40} /> : null}
        </View>
        <View style={styles.text}>
          <AppText variant="caption" tone="muted">
            {goal.affordable ? 'John can afford' : 'Saving for'}
          </AppText>
          <AppText variant="heading">{goal.item.name}</AppText>
          <View style={[styles.track, { backgroundColor: colors.raised }]}>
            <View
              style={[
                styles.fill,
                { backgroundColor: colors.accent, width: `${Math.round(goal.progress * 100)}%` },
              ]}
            />
          </View>
          <AppText
            variant="caption"
            tone={goal.affordable ? 'accent' : 'muted'}
            style={styles.tabular}
          >
            {status}
          </AppText>
        </View>
      </Card>
    </PressableScale>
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
    overflow: 'hidden',
  },
  text: { flex: 1, gap: 4 },
  track: { height: 6, borderRadius: radius.pill, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: radius.pill },
  tabular: { fontVariant: ['tabular-nums'] },
});
