import * as Haptics from 'expo-haptics';
import { Alert, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { recordPurchase } from '@/backend/queries';
import type { Hobby } from '@/domain/life/schedule';
import {
  canBuy,
  type Currency,
  HOBBY_PRICES,
  hobbyItemId,
  SHOP_ITEMS,
  type Slot,
} from '@/domain/life/shop';
import { formatCoins } from '@/features/life/copy';
import { useLife } from '@/features/life/useLife';
import { useRuntimeStore } from '@/stores/runtime-store';
import { AppText, Card, Icon, PressableScale, Screen } from '@/ui/components';
import { icons } from '@/ui/icons';
import { enter } from '@/ui/motion';
import { PixelScene } from '@/ui/pixel/PixelScene';
import { PixelSprite } from '@/ui/pixel/PixelSprite';
import { itemSprite } from '@/ui/pixel/room';
import { radius, space, useTheme } from '@/ui/theme';

const SLOT_LABEL: Record<Slot, string> = {
  floorLeft: 'Plants and lamps',
  floorRight: 'Furniture',
  wallLeft: 'Wall art',
  wallRight: 'Wall',
  window: 'Window',
  rug: 'Rugs',
  ceiling: 'Lights',
  shelf: 'Shelf',
};
const SLOTS = Object.keys(SLOT_LABEL) as Slot[];

const HOBBIES: { hobby: Hobby; name: string }[] = [
  { hobby: 'reading', name: 'Reading' },
  { hobby: 'guitar', name: 'Guitar' },
  { hobby: 'training', name: 'Training' },
  { hobby: 'painting', name: 'Painting' },
];

export default function Shop() {
  const life = useLife();

  const buy = (itemId: string, name: string, price: number, currency: Currency) => {
    const balance = currency === 'money' ? life.wallet.money : life.wallet.lifePoints;
    const check = canBuy(itemId, price, balance, life.purchases);
    if (!check.ok) return;
    const unit = currency === 'money' ? 'coins' : 'Life Points';
    Alert.alert(`Buy ${name}?`, `${formatCoins(price)} ${unit}`, [
      { text: 'Not now', style: 'cancel' },
      {
        text: 'Buy',
        onPress: async () => {
          await recordPurchase({ itemId, currency, price, timestamp: Date.now() });
          useRuntimeStore.getState().tick();
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        },
      },
    ]);
  };

  return (
    <Screen padTop tabBar>
      <View style={styles.header}>
        <AppText variant="title">Shop</AppText>
        <AppText variant="caption" tone="muted">
          {formatCoins(life.wallet.money)} coins · {formatCoins(life.wallet.lifePoints)} Life
          Points. John is paid each morning for the day before.
        </AppText>
      </View>

      <View style={styles.section}>
        <AppText variant="label" tone="secondary">
          Hobbies
        </AppText>
        <View style={styles.grid}>
          {HOBBIES.map(({ hobby, name }, i) => {
            const owned = life.hobbies.includes(hobby);
            const price = HOBBY_PRICES[hobby];
            return (
              <Animated.View key={hobby} entering={enter(i)} style={styles.cell}>
                <Tile
                  name={name}
                  price={price}
                  unit="LP"
                  owned={owned}
                  affordable={price <= life.wallet.lifePoints}
                  onPress={() => buy(hobbyItemId(hobby), name, price, 'lifePoints')}
                  art={<PixelScene scene={hobby} size={64} />}
                />
              </Animated.View>
            );
          })}
        </View>
      </View>

      {SLOTS.map((slot) => (
        <View key={slot} style={styles.section}>
          <AppText variant="label" tone="secondary">
            {SLOT_LABEL[slot]}
          </AppText>
          <View style={styles.grid}>
            {SHOP_ITEMS.filter((item) => item.slot === slot).map((item) => {
              const sprite = itemSprite(item.id);
              return (
                <View key={item.id} style={styles.cell}>
                  <Tile
                    name={item.name}
                    price={item.price}
                    unit="coins"
                    owned={life.purchases.some((p) => p.itemId === item.id)}
                    placed={life.furniture[slot] === item.id}
                    affordable={item.price <= life.wallet.money}
                    onPress={() => buy(item.id, item.name, item.price, 'money')}
                    art={sprite ? <PixelSprite sprite={sprite} box={56} /> : null}
                  />
                </View>
              );
            })}
          </View>
        </View>
      ))}
    </Screen>
  );
}

function Tile({
  name,
  price,
  unit,
  owned,
  placed,
  affordable,
  onPress,
  art,
}: {
  name: string;
  price: number;
  unit: string;
  owned: boolean;
  placed?: boolean;
  affordable: boolean;
  onPress: () => void;
  art: React.ReactNode;
}) {
  const { colors } = useTheme();
  const status = owned ? (placed ? 'In John’s home' : 'Owned') : `${formatCoins(price)} ${unit}`;
  const card = (
    <Card style={[styles.tile, !owned && !affordable && styles.dim]}>
      <View style={[styles.art, { backgroundColor: colors.raised }]}>{art}</View>
      <AppText variant="label" numberOfLines={1}>
        {name}
      </AppText>
      <View style={styles.price}>
        {owned ? <Icon name={icons.check} size={14} color={colors.accent} /> : null}
        <AppText variant="caption" tone={owned ? 'accent' : 'muted'} style={styles.tabular}>
          {status}
        </AppText>
      </View>
    </Card>
  );
  // Owned items are not buttons; fading them like a disabled control would read as "locked".
  if (owned) {
    return (
      <View accessible accessibilityLabel={`${name}, ${status}`}>
        {card}
      </View>
    );
  }
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={`${name}, ${status}`}
      accessibilityHint={affordable ? undefined : 'Not enough yet'}
      pressedScale={0.97}
      onPress={affordable ? onPress : undefined}
    >
      {card}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  header: { gap: space.xs, marginBottom: space.xs },
  section: { gap: space.sm, marginTop: space.sm },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  cell: { width: '48%', flexGrow: 1 },
  tile: { gap: space.xs },
  dim: { opacity: 0.55 },
  art: {
    height: 80,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  price: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  tabular: { fontVariant: ['tabular-nums'] },
});
