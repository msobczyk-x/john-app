import type { Hobby } from './schedule';

export type Currency = 'money' | 'lifePoints';
export type Slot =
  'floorLeft' | 'floorRight' | 'wallLeft' | 'wallRight' | 'window' | 'rug' | 'ceiling' | 'shelf';

export type ShopItem = { id: string; name: string; slot: Slot; price: number };

/** Furniture bought with Money. The latest item bought for a slot is the one shown. */
export const SHOP_ITEMS: readonly ShopItem[] = [
  { id: 'plant-small', name: 'Little plant', slot: 'floorLeft', price: 300 },
  { id: 'floor-lamp', name: 'Floor lamp', slot: 'floorLeft', price: 900 },
  { id: 'monstera', name: 'Monstera', slot: 'floorLeft', price: 2400 },
  { id: 'poster', name: 'Mountain poster', slot: 'wallLeft', price: 400 },
  { id: 'painting', name: 'Framed painting', slot: 'wallLeft', price: 1500 },
  { id: 'clock', name: 'Wall clock', slot: 'wallRight', price: 600 },
  { id: 'wall-shelf', name: 'Wall shelf', slot: 'wallRight', price: 1300 },
  { id: 'neon', name: 'Neon sign', slot: 'wallRight', price: 3000 },
  { id: 'bookshelf', name: 'Bookshelf', slot: 'floorRight', price: 2000 },
  { id: 'armchair', name: 'Armchair', slot: 'floorRight', price: 3500 },
  { id: 'record-player', name: 'Record player', slot: 'floorRight', price: 5000 },
  { id: 'rug-striped', name: 'Striped rug', slot: 'rug', price: 700 },
  { id: 'rug-round', name: 'Round rug', slot: 'rug', price: 1600 },
  { id: 'curtains', name: 'Curtains', slot: 'window', price: 800 },
  { id: 'window-plants', name: 'Window herbs', slot: 'window', price: 1200 },
  { id: 'string-lights', name: 'String lights', slot: 'ceiling', price: 1000 },
  { id: 'pendant', name: 'Pendant lamp', slot: 'ceiling', price: 1800 },
  { id: 'radio', name: 'Radio', slot: 'shelf', price: 900 },
  { id: 'fishbowl', name: 'Fish bowl', slot: 'shelf', price: 1400 },
  { id: 'trophy', name: 'Trophy', slot: 'shelf', price: 2500 },
  { id: 'cactus', name: 'Cactus', slot: 'floorLeft', price: 500 },
  { id: 'beanbag', name: 'Beanbag', slot: 'floorLeft', price: 2200 },
  { id: 'side-table', name: 'Side table and lamp', slot: 'floorRight', price: 1700 },
  { id: 'piano', name: 'Upright piano', slot: 'floorRight', price: 7000 },
  { id: 'photo-frames', name: 'Family photos', slot: 'wallLeft', price: 700 },
  { id: 'world-map', name: 'World map', slot: 'wallLeft', price: 1100 },
  { id: 'mirror', name: 'Round mirror', slot: 'wallRight', price: 1200 },
  { id: 'blinds', name: 'Blinds', slot: 'window', price: 600 },
  { id: 'paper-lantern', name: 'Paper lantern', slot: 'ceiling', price: 1400 },
  { id: 'rug-moss', name: 'Moss rug', slot: 'rug', price: 1300 },
];

/** Hobbies John can take up, bought with Life Points. Reading is free from the start. */
export const HOBBY_PRICES: Record<Hobby, number> = {
  reading: 0,
  guitar: 60,
  training: 100,
  painting: 150,
  gardening: 120,
};

export type Purchase = { itemId: string; currency: Currency; price: number; timestamp: number };

export function hobbyItemId(hobby: Hobby): string {
  return `hobby:${hobby}`;
}

export function spent(purchases: Purchase[]): Record<Currency, number> {
  const total = { money: 0, lifePoints: 0 };
  for (const p of purchases) total[p.currency] += p.price;
  return total;
}

export function owns(purchases: Purchase[], itemId: string): boolean {
  return purchases.some((p) => p.itemId === itemId);
}

export function ownedHobbies(purchases: Purchase[]): Hobby[] {
  return (Object.keys(HOBBY_PRICES) as Hobby[]).filter(
    (h) => HOBBY_PRICES[h] === 0 || owns(purchases, hobbyItemId(h)),
  );
}

export type Placements = Partial<Record<Slot, string>>;

/**
 * Item shown in each slot: the one the user placed there, if they own it,
 * otherwise the most recent purchase for it.
 */
export function furnishing(
  purchases: Purchase[],
  placements: Placements = {},
): Partial<Record<Slot, ShopItem>> {
  const room: Partial<Record<Slot, ShopItem>> = {};
  for (const p of [...purchases].sort((a, b) => a.timestamp - b.timestamp)) {
    const item = SHOP_ITEMS.find((i) => i.id === p.itemId);
    if (item) room[item.slot] = item;
  }
  for (const [slot, id] of Object.entries(placements) as [Slot, string][]) {
    const item = SHOP_ITEMS.find((i) => i.id === id && i.slot === slot);
    if (item && owns(purchases, id)) room[slot] = item;
  }
  return room;
}

export type SavingsGoal = { item: ShopItem; affordable: boolean; progress: number };

/** The cheapest item John doesn't own yet, and how close the wallet is to it. */
export function nextGoal(purchases: Purchase[], money: number): SavingsGoal | null {
  const item = SHOP_ITEMS.filter((i) => !owns(purchases, i.id)).sort(
    (a, b) => a.price - b.price,
  )[0];
  if (!item) return null;
  return { item, affordable: money >= item.price, progress: Math.min(1, money / item.price) };
}

export type BuyCheck = { ok: true } | { ok: false; reason: 'owned' | 'too-expensive' };

export function canBuy(
  itemId: string,
  price: number,
  balance: number,
  purchases: Purchase[],
): BuyCheck {
  if (owns(purchases, itemId)) return { ok: false, reason: 'owned' };
  if (price > balance) return { ok: false, reason: 'too-expensive' };
  return { ok: true };
}
