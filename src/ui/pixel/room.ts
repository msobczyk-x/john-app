import type { Frame, Layer, Sprite } from './sprites';

/**
 * John's apartment: a 64×48 room with a window, his activity vignette in the
 * middle and one spot per furniture slot. Type-only imports keep this file
 * loadable by the plain-Node preview script.
 */

export const ROOM_W = 64;
export const ROOM_H = 48;
const FLOOR_Y = 36;
const FLOOR_BOTTOM = 46;

export type RoomSlot =
  'floorLeft' | 'floorRight' | 'wallLeft' | 'wallRight' | 'window' | 'rug' | 'ceiling' | 'shelf';

function fill(w: number, h: number, ch: string): Sprite {
  return Array.from({ length: h }, () => ch.repeat(w));
}

function rows(w: number, h: number, pick: (x: number, y: number) => string): Sprite {
  return Array.from({ length: h }, (_, y) =>
    Array.from({ length: w }, (_, x) => pick(x, y)).join(''),
  );
}

/** Wall, baseboard and floorboards for a room `width` wide with `top` extra rows of wall above. */
function shell(width: number, top: number): Layer[] {
  return [
    // A bleeding room continues past its top edge, so only a boxed one gets the ceiling shade.
    { sprite: rows(width, top + FLOOR_Y, (_, y) => (top === 0 && y < 2 ? 'J' : 'j')), x: 0, y: 0 },
    { sprite: rows(width, 2, (_, y) => (y === 0 ? 'k' : 'D')), x: 0, y: top + FLOOR_Y },
    {
      sprite: rows(width, ROOM_H - FLOOR_Y - 2, (x, y) =>
        (x + (y % 2) * 8) % 16 === 0 ? 'Q' : y % 3 === 2 ? 'Q' : 'q',
      ),
      x: 0,
      y: top + FLOOR_Y + 2,
    },
  ];
}

const WINDOW = rows(14, 14, (x, y) => {
  if (x === 0 || y === 0 || x === 13 || y === 13 || x === 7 || y === 7) return 'D';
  return y < 7 ? 'x' : 'X';
});
const SILL = ['kkkkkkkkkkkkkkkk', 'kddddddddddddddk'];

const ITEMS: Record<string, Sprite> = {
  'plant-small': ['.f..f.', 'fFffFf', '.fFFf.', '..ff..', 'kttttk', '.tTTt.', '.tttt.', '.kkkk.'],
  'floor-lamp': [
    '..kkk..',
    '.kYYYk.',
    'kYYYYYk',
    'kkkkkkk',
    ...fill(7, 14, '.').map(() => '...k...'),
    '..kkk..',
    '.kkkkk.',
  ],
  monstera: [
    '...f....f...',
    '..fFf..fFf..',
    '.fFfFffFfFf.',
    'fFf.fFFf.fFf',
    'ff.fFffFf.ff',
    '.f.fF..Ff.f.',
    '...fF..Ff...',
    '....fFFf....',
    '.....FF.....',
    '.....FF.....',
    '..kttttttk..',
    '..ktTTTTtk..',
    '..kttttttk..',
    '...kttttk...',
    '...kkkkkk...',
  ],
  poster: [
    'kkkkkkkkkk',
    'kaaaaaaaak',
    'kaaaaaOOak',
    'kaaaaaOOak',
    'kaaaMaaaak',
    'kaaMMMaaak',
    'kaMMMMMaak',
    'kMMMMMMMMk',
    'kffffffffk',
    'kffffffffk',
    'kkkkkkkkkk',
  ],
  painting: [
    'EEEEEEEEEEEE',
    'EkkkkkkkkkkE',
    'EkAAAAAAAAkE',
    'EkAAAOOAAAkE',
    'EkAAOOOOAAkE',
    'EkffffffffkE',
    'EkfFfffFffkE',
    'EkkkkkkkkkkE',
    'EEEEEEEEEEEE',
  ],
  clock: [
    '..kkkk..',
    '.kaaaak.',
    'kaaakaak',
    'kaaakaak',
    'kaaakkak',
    'kaaaaaak',
    '.kaaaak.',
    '..kkkk..',
  ],
  'wall-shelf': [
    '.nB.u.........',
    '.nBuu....ff...',
    '.nBuu...fFf...',
    '.nBuu...ktk...',
    'kkkkkkkkkkkkkk',
    'kDDDDDDDDDDDDk',
    'kkkkkkkkkkkkkk',
    '.kk........kk.',
  ],
  neon: [
    '.VV...VV.',
    'VVVV.VVVV',
    'VVVVVVVVV',
    'VVVVVVVVV',
    '.VVVVVVV.',
    '..VVVVV..',
    '...VVV...',
    '....V....',
  ],
  bookshelf: [
    'kkkkkkkkkkkk',
    'kDnnBBuuyyDk',
    'kDnnBBuuyyDk',
    'kDnnBBuuyyDk',
    'kDDDDDDDDDDk',
    'kDBuuy.nnBDk',
    'kDBuuy.nnBDk',
    'kDBuuy.nnBDk',
    'kDDDDDDDDDDk',
    'kDyyn..fF.Dk',
    'kDyyn.fFf.Dk',
    'kDyyn.ktk.Dk',
    'kDDDDDDDDDDk',
    'kDuunnBByyDk',
    'kDuunnBByyDk',
    'kDuunnBByyDk',
    'kDDDDDDDDDDk',
    'kkkkkkkkkkkk',
    '.kk......kk.',
  ],
  armchair: [
    '..kkkkkkkkkk..',
    '.kNNNNNNNNNNk.',
    '.kNNNNNNNNNNk.',
    '.kNNNNNNNNNNk.',
    'kkkNNNNNNNNkkk',
    'kNkggggggggkNk',
    'kNkNNNNNNNNkNk',
    'kNkNNNNNNNNkNk',
    'kNNNNNNNNNNNNk',
    'kggggggggggggk',
    'kkkkkkkkkkkkkk',
    '.kk........kk.',
  ],
  'record-player': [
    '..kkkkkkkk..',
    '.kLLLLLLLLk.',
    '.kLKKKKKLik.',
    '.kLKKOKKLik.',
    '.kLKKKKKLLk.',
    '.kkkkkkkkkk.',
    'kDDDDDDDDDDk',
    'kddddddddddk',
    'kkkkkkkkkkkk',
    '.kDk....kDk.',
    '.kDk....kDk.',
    '.kkk....kkk.',
  ],
  'rug-striped': rows(34, 4, (x, y) =>
    y === 0 || y === 3 || x === 0 || x === 33 ? 'k' : Math.floor(x / 3) % 2 ? 'y' : 'I',
  ),
  'rug-round': rows(30, 5, (x, y) => {
    const dx = (x - 14.5) / 15;
    const dy = (y - 2) / 2.6;
    const d = dx * dx + dy * dy;
    if (d > 1) return '.';
    if (d > 0.72) return 'k';
    return d > 0.4 ? 'y' : '1';
  }),
  curtains: rows(20, 17, (x, y) => {
    if (y === 0) return 'k';
    const panel = x < 4 || x > 15;
    if (!panel) return '.';
    return x === 0 || x === 19 || x === 3 || x === 16 ? 'k' : (x + y) % 4 === 0 ? 'T' : 'I';
  }),
  'window-plants': [
    '.f...f...f.f..',
    'fFf.fFf.fFfFf.',
    '.f...f...fFf..',
    'kttk.kttk.kttk',
    '.tt...tt...tt.',
  ],
  'string-lights': rows(ROOM_W, 5, (x, y) => {
    const sag = Math.round(2 + 1.5 * Math.sin((x / ROOM_W) * Math.PI * 4 - Math.PI / 2));
    if (y === sag) return x % 8 === 4 ? 'k' : 'k';
    if (y === sag + 1 && x % 8 === 4) return ['Y', 'V', 'A', 'O'][((x / 8) % 4) | 0];
    return '.';
  }),
  pendant: [
    '...k...',
    '...k...',
    '...k...',
    '...k...',
    '..kkk..',
    '.kEEEk.',
    'kEEEEEk',
    'kkkkkkk',
    '..YYY..',
  ],
  radio: ['......k.', '.....k..', 'kkkkkkkk', 'knnnnaak', 'knknnaOk', 'kkkkkkkk'],
  fishbowl: ['..kkkk..', '.kAAAAk.', 'kAAOAAAk', 'kAOOAAAk', 'kAAAAAAk', '.kAAAAk.', '..kkkk..'],
  trophy: ['E.EEE.E', 'EEEEEEE', '.EEEEE.', '..EEE..', '...E...', '..EEE..', '.kkkkk.', '.kDDDk.'],
};

const SHELF_PLANK = ['kkkkkkkkkkkk', 'kDDDDDDDDDDk'];
const SHELF_Y = 23;

const SLOT_ITEMS: Record<RoomSlot, string[]> = {
  floorLeft: ['plant-small', 'floor-lamp', 'monstera'],
  floorRight: ['bookshelf', 'armchair', 'record-player'],
  wallLeft: ['poster', 'painting'],
  wallRight: ['clock', 'wall-shelf', 'neon'],
  window: ['curtains', 'window-plants'],
  rug: ['rug-striped', 'rug-round'],
  ceiling: ['string-lights', 'pendant'],
  shelf: ['radio', 'fishbowl', 'trophy'],
};

export function itemSprite(id: string): Sprite | undefined {
  return ITEMS[id];
}

export function roomItemIds(): string[] {
  return Object.values(SLOT_ITEMS).flat();
}

function place(slot: RoomSlot, itemId: string, sprite: Sprite): Layer {
  const w = sprite[0].length;
  const h = sprite.length;
  switch (slot) {
    case 'floorLeft':
      return { sprite, x: 2, y: FLOOR_BOTTOM - h };
    case 'floorRight':
      return { sprite, x: ROOM_W - 2 - w, y: FLOOR_BOTTOM - h };
    case 'wallLeft':
      return { sprite, x: 5, y: 8 };
    case 'wallRight':
      return { sprite, x: ROOM_W - 5 - w, y: 5 };
    case 'window':
      return itemId === 'curtains' ? { sprite, x: 22, y: 3 } : { sprite, x: 25, y: 17 - h + 1 };
    case 'rug':
      return { sprite, x: Math.floor((ROOM_W - w) / 2), y: 41 };
    case 'ceiling':
      return w === ROOM_W ? { sprite, x: 0, y: 0 } : { sprite, x: 10, y: 0 };
    case 'shelf':
      return { sprite, x: ROOM_W - 14 - Math.ceil(w / 2), y: SHELF_Y - h };
  }
}

/** Draw order: wall decor and window, then the floor items and rug, then John in front. */
const ORDER: RoomSlot[] = [
  'ceiling',
  'wallLeft',
  'wallRight',
  'shelf',
  'window',
  'floorLeft',
  'floorRight',
  'rug',
];

export type RoomSize = {
  /** Columns; anything past 64 is extra wall and floor split evenly on both sides. */
  width?: number;
  /** Extra rows of wall above the room, e.g. to reach behind the status bar. */
  top?: number;
};

/**
 * One room frame: furniture by slot (item ids) around John's activity frame.
 * The furnished 64×48 room sits centred at the bottom of a `width` × (48 + `top`) canvas.
 */
export function roomFrame(
  john: Frame,
  furniture: Partial<Record<RoomSlot, string>>,
  { width = ROOM_W, top = 0 }: RoomSize = {},
): Frame {
  const dx = Math.max(0, Math.floor((width - ROOM_W) / 2));
  const shift = (l: Layer): Layer => ({ ...l, x: l.x + dx, y: l.y + top });
  const layers: Layer[] = [
    { sprite: WINDOW, x: 25, y: 4 },
    { sprite: SILL, x: 24, y: 18 },
  ];
  const decor: Layer[] = [];
  for (const slot of ORDER) {
    const itemId = furniture[slot];
    const sprite = itemId ? ITEMS[itemId] : undefined;
    if (!itemId || !sprite) continue;
    if (slot === 'shelf') decor.push({ sprite: SHELF_PLANK, x: ROOM_W - 20, y: SHELF_Y });
    const layer = place(slot, itemId, sprite);
    if (slot === 'rug') layers.push(layer);
    else decor.push(layer);
  }
  return [
    ...shell(Math.max(width, ROOM_W), top),
    ...[...layers, ...decor, ...john.map((l) => ({ ...l, x: l.x + 16, y: l.y + 15 }))].map(shift),
  ];
}

export { SLOT_ITEMS };
