import type { Season } from '@/domain/life/calendar';
import type { GoalId } from '@/domain/life/goals';
import type { GoalTouch, RoomLife, VisitorId } from '@/domain/life/room';
import type { Hobby, JohnActivity } from '@/domain/life/schedule';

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
  cactus: [
    '...f...',
    '..fFf..',
    'f.fFf..',
    'fFfFf.f',
    '.fFFfFf',
    '..fFf..',
    '..fFf..',
    '.kkkkk.',
    '.ktttk.',
    '.kTTTk.',
    '.ktttk.',
    '..kkk..',
  ],
  beanbag: [
    '....kkkk....',
    '..kk1111kk..',
    '.k11111111k.',
    'k1111111111k',
    'k1W11111W11k',
    'k1111111111k',
    '.k11111111k.',
    '..kkkkkkkk..',
  ],
  'side-table': [
    '...kkkk...',
    '..kYYYYk..',
    '.kYYYYYYk.',
    '..kkkkkk..',
    '....kk....',
    '....kk....',
    '..kkkkkk..',
    'kkkkkkkkkk',
    'kddddddddk',
    'kDDDDDDDDk',
    '.kDk..kDk.',
    '.kDk..kDk.',
    '.kkk..kkk.',
  ],
  piano: [
    'kkkkkkkkkkkkkk',
    'kDDDDDDDDDDDDk',
    'kDddddddddddDk',
    'kDdaaaaaaaadDk',
    'kDdaaaaaaaadDk',
    'kDddddddddddDk',
    'kkkkkkkkkkkkkk',
    'kwkwkkwkwkwkwk',
    'kwkwkkwkwkwkwk',
    'kwwwwwwwwwwwwk',
    'kkkkkkkkkkkkkk',
    'kDddddddddddDk',
    'kDddddddddddDk',
    'kDddddddddddDk',
    'kDk........kDk',
    'kkk........kkk',
  ],
  'photo-frames': [
    'kkkkkk.......',
    'kyyyyk.......',
    'kyssyk.kkkkkk',
    'kyhhyk.kaaaak',
    'kyyyyk.kaMMak',
    'kkkkkk.kMMMak',
    '.......kffffk',
    '..kkkk.kkkkkk',
    '..kOOk.......',
    '..kkkk.......',
  ],
  'world-map': [
    'kkkkkkkkkkkkkk',
    'kAAAAAAAAAAAAk',
    'kAffAAAAfffAAk',
    'kAfffAAAffffAk',
    'kAAffAAAfAfAAk',
    'kAAAfAAAAAffAk',
    'kAAAfAAAAAAfAk',
    'kAAAAAAAAAAAAk',
    'kkkkkkkkkkkkkk',
  ],
  mirror: [
    '..kkkkk..',
    '.kEEEEEk.',
    'kEAAwAAEk',
    'kEAwAAAEk',
    'kEAAAAAEk',
    'kEAAAAAEk',
    'kEAAAAAEk',
    'kEAAAAAEk',
    '.kEEEEEk.',
    '..kkkkk..',
  ],
  /** Half drawn over the top of the window. */
  blinds: rows(14, 8, (x, y) => {
    if (y === 7 || x === 0 || x === 13) return 'k';
    return y % 2 === 0 ? 'y' : 'v';
  }),
  'paper-lantern': [
    '....k....',
    '....k....',
    '...kkk...',
    '.kaaaaak.',
    'kaaYYYaak',
    'kaYYYYYak',
    'kaaYYYaak',
    '.kaaaaak.',
    '...kkk...',
  ],
  'rug-moss': rows(26, 4, (x, y) =>
    y === 0 || y === 3 || x === 0 || x === 25 ? 'k' : (x + y) % 5 === 0 ? 'F' : 'f',
  ),
};

/** Where the December tree stands: front left, beside John. */
const TREE_X = 6;

/** A wall plank `w` wide: an outline over dark wood. */
const plank = (w: number): Sprite => ['k'.repeat(w), `k${'D'.repeat(w - 2)}k`];
const SHELF_PLANK = plank(12);
const SHELF_Y = 23;

const SLOT_ITEMS: Record<RoomSlot, string[]> = {
  floorLeft: ['plant-small', 'floor-lamp', 'monstera', 'cactus', 'beanbag'],
  floorRight: ['bookshelf', 'armchair', 'record-player', 'side-table', 'piano'],
  wallLeft: ['poster', 'painting', 'photo-frames', 'world-map'],
  wallRight: ['clock', 'wall-shelf', 'neon', 'mirror'],
  window: ['curtains', 'window-plants', 'blinds'],
  rug: ['rug-striped', 'rug-round', 'rug-moss'],
  ceiling: ['string-lights', 'pendant', 'paper-lantern'],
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
      if (itemId === 'curtains') return { sprite, x: 22, y: 3 };
      if (itemId === 'blinds') return { sprite, x: 25, y: 4 };
      return { sprite, x: 25, y: 17 - h + 1 };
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

const CAT_SITTING: Sprite = [
  'k.....k...',
  'kUk.kUk...',
  'kuuuuuk...',
  'kueueuk...',
  'kuuruuk.k.',
  '.kuuuk.kuk',
  'kuuyuuk.uk',
  'kuuyuuukuk',
  'kuuyuuuuk.',
  '.kkkkkkk..',
];

const BIRD: Sprite = ['.kk...', 'kBek..', 'OBBBk.', '.kWBBk', '..kkk.', '..k.k.'];

const FRIEND_STAND: Sprite = [
  '..kkkkkkkk..',
  '.kZZZZZZZZk.',
  'kZZZZZZZZZZk',
  'kZZssssssZZk',
  'kZssssssssZk',
  'kZsessssesZk',
  'kZsessssesZk',
  'kZrssssssrZk',
  'kZssssmmsZZk',
  'kZksssssskZk',
  'kZ.kkkkkk.Zk',
  '.kPPPPPPPPk.',
  'kPPPPPPPPPPk',
  'kPgPPPPPPgPk',
  'kPgPPPPPPgPk',
  'ksgPPPPPPgsk',
  '.kppppppppk.',
  '.kpppkkpppk.',
  '.kppk..kppk.',
  '.kbbk..kbbk.',
  '.kkkk..kkkk.',
];

const FRIEND_SIT: Sprite = [
  ...FRIEND_STAND.slice(0, 16),
  'kppppppppppk',
  'kppppppppppk',
  '.kbbk..kbbk.',
  '.kkkk..kkkk.',
];

const SHADOW: Sprite = ['..oooooooooo..', 'oooooooooooooo'];

const DESK_PLANT: Sprite = ['f.f.', 'fFf.', '.Ff.', 'kttk', '.tt.'];
const DESK_MUG: Sprite = ['kkkk.', 'kyykk', 'kyyk.', 'kkkk.'];
const DESK_LAMP: Sprite = [
  '.kkkkk',
  'kEEEEk',
  '.kYYY.',
  '.k....',
  '.k....',
  '.k....',
  '.k....',
  '.k....',
  '.k....',
  'kkk...',
];

const PROP_GUITAR: Sprite = [
  '..kkk..',
  '..kUk..',
  '..kUk..',
  '..kUk..',
  '..kUk..',
  '.kkUkk.',
  'kuuUuuk',
  'kuuUuuk',
  '.kuuuk.',
  '.kuKuk.',
  'kuuuuuk',
  'kuuuuuk',
  'kuuuuuk',
  '.kkkkk.',
];

const PROP_BOOKS: Sprite = [
  'kkkkkk.',
  'knnnyk.',
  'kkkkkkk',
  '.kBBByk',
  'kkkkkkk',
  'kfffyk.',
  'kkkkkk.',
];

/** A trough of seedlings on the floor. */
const PROP_SEEDLINGS: Sprite = [
  '.f..f..f.',
  'fFf.F.fFf',
  '.F..F..F.',
  'kkkkkkkkk',
  'ktttttttk',
  'kkkkkkkkk',
];

const PROP_DUMBBELLS: Sprite = ['kk.kk.kk.kk', 'kiiik.kiiik', 'kk.kk.kk.kk'];

/** Two canvases leaning on the wall: a finished landscape in front of a blank one. */
const PROP_CANVASES: Sprite = [
  '....kkkkkkk',
  '....kdddddk',
  '....kdaaadk',
  '....kdaaadk',
  'kkkkkkkkadk',
  'kddddddkadk',
  'kdaaOOdkadk',
  'kdaaOOdkadk',
  'kdRaaadkddk',
  'kdRRfFdkkkk',
  'kddddddk...',
  'kkkkkkkk...',
];

/** Where each hobby's prop stands; back props lean on the wall behind John, front ones sit on the floor. */
const PROPS: Record<Hobby, { sprite: Sprite; x: number; y: number; front: boolean }> = {
  guitar: { sprite: PROP_GUITAR, x: 14, y: 26, front: false },
  painting: { sprite: PROP_CANVASES, x: 42, y: 28, front: false },
  reading: { sprite: PROP_BOOKS, x: 12, y: 39, front: true },
  training: { sprite: PROP_DUMBBELLS, x: 42, y: 43, front: true },
  gardening: { sprite: PROP_SEEDLINGS, x: 30, y: 40, front: true },
};

/** Each goal's keepsake, 4 wide and at most 5 tall, standing on the ledge under the left wall picture. */
const KEEPSAKES: Record<GoalId, Sprite> = {
  // The phone, parked in a little wooden dock; low enough to stay clear of a dark picture frame.
  'scroll-less': ['.kk.', 'kllk', 'kddk', 'kkkk'],
  // A crescent-moon night light.
  'sleep-better': ['.kk.', 'kYYk', 'kYk.', 'kYYk', '.kk.'],
  // A clipboard with every box ticked.
  'focus-work': ['.kk.', 'kaak', 'kaGk', 'kGak', 'kkkk'],
  // A cup of brushes and pencils.
  'more-hobby': ['.RO.', '.kk.', 'kddk', 'kddk', 'kkkk'],
  // A framed photo of John with a friend.
  'be-present': ['kkkk', 'kssk', 'kcPk', 'kkkk', '.kk.'],
};
/** The keepsake in gold, for a goal whose journey is complete. */
const gild = (art: Sprite): Sprite => art.map((row) => row.replaceAll('k', 'E'));
const LEDGE = plank(16);
const LEDGE_X = 4;
const LEDGE_Y = 24;
/** Tied on the ledge's top edge, under the keepsake, where a visitor's head does not reach. */
const RIBBON = ['RR'];

/**
 * The goal ledge: one keepsake per goal. The second milestone ties a ribbon
 * on the ledge under it, the last one gilds its outline.
 */
function ledgeLayers(touches: readonly GoalTouch[]): Layer[] {
  if (touches.length === 0) return [];
  const layers: Layer[] = [{ sprite: LEDGE, x: LEDGE_X, y: LEDGE_Y }];
  touches.forEach(({ goal, level }, i) => {
    const x = LEDGE_X + 1 + i * 5;
    const sprite = level >= 3 ? gild(KEEPSAKES[goal]) : KEEPSAKES[goal];
    layers.push({ sprite, x, y: LEDGE_Y - sprite.length });
    if (level >= 2) layers.push({ sprite: RIBBON, x: x + 1, y: LEDGE_Y });
  });
  return layers;
}

/** Rank decor on John's desk, in room coordinates; only drawn while he works. */
const DESK_DECOR: Layer[][] = [
  [],
  [
    { sprite: DESK_PLANT, x: 22, y: 32 },
    { sprite: DESK_MUG, x: 37, y: 33 },
  ],
  [
    { sprite: DESK_LAMP, x: 20, y: 27 },
    { sprite: DESK_PLANT, x: 23, y: 32 },
    { sprite: DESK_MUG, x: 37, y: 33 },
  ],
];

const SNOWFLAKES = new Set(['2,2', '5,4', '10,1', '11,5', '3,9', '9,10', '12,9', '4,6', '9,3']);

/** What the season puts on the window glass, drawn over the 14×14 window. */
const WINDOW_SEASON: Record<Season, Sprite> = {
  winter: rows(14, 14, (x, y) => {
    const glass = x % 7 !== 0 && x !== 13;
    if (y === 0) return glass || x === 7 ? 'w' : '.';
    if (y === 12 && glass) return 'w';
    if (y === 11 && glass && (x * 3) % 5 < 2) return 'w';
    return SNOWFLAKES.has(`${x},${y}`) ? 'w' : '.';
  }),
  spring: [
    '..............',
    '..23...2..32..',
    '.2DD3.232.D23.',
    '..3.DDD3.DD...',
    '......3DD.....',
    '...........2..',
    ...fill(14, 8, '.'),
  ],
  summer: [
    '..............',
    '...Y..........',
    '..YOY.........',
    '.YOOOY........',
    '..YOY.........',
    '...Y..........',
    ...fill(14, 8, '.'),
  ],
  autumn: [
    '..............',
    '...O..........',
    '..........u...',
    '.....n........',
    '.........O....',
    '..u...........',
    '..............',
    '..............',
    '.........n....',
    '...O..........',
    '...........u..',
    '.....u........',
    '..n.....O..u..',
    '..............',
  ],
};

const TREE: Sprite = [
  '.....E.....',
  '....EYE....',
  '.....k.....',
  '....kFk....',
  '...kFfFk...',
  '...kfRfk...',
  '..kFfFfFk..',
  '..kfFfOfk..',
  '.kFfAfFfFk.',
  '.kfFfFfRfk.',
  'kFfOfFfFfFk',
  'kkkkkkkkkkk',
  '....kDk....',
  '...kttTk...',
  '...ktTtk...',
  '....kkk....',
];

export type VisitorSpot = 'sill' | 'window' | 'armchair' | 'left' | 'right';

/**
 * The scene the room is telling: John's life, what he is doing right now and
 * whether it is dark outside (no summer sun at night).
 */
export type RoomStory = { life: RoomLife; activity: JohnActivity; night?: boolean };

/**
 * Which visitors are in the room and where. The friend and the bird keep
 * daytime hours, so they are not there while John sleeps; nobody visits an
 * empty flat but the cat.
 */
export function visitorSpots(
  { life, activity }: RoomStory,
  furniture: Partial<Record<RoomSlot, string>>,
): { id: VisitorId; spot: VisitorSpot }[] {
  const away = activity === 'sleeping' || activity === 'vacation';
  const spotFor = (id: VisitorId): VisitorSpot | null => {
    if (id === 'cat') return 'sill';
    if (away) return null;
    if (id === 'bird') return 'window';
    if (furniture.floorRight === 'armchair') return 'armchair';
    return furniture.floorLeft && !furniture.floorRight ? 'right' : 'left';
  };
  return life.visitors.flatMap((id) => {
    const spot = spotFor(id);
    return spot ? [{ id, spot }] : [];
  });
}

function visitorLayers(spot: VisitorSpot, furniture: Partial<Record<RoomSlot, string>>): Layer[] {
  switch (spot) {
    case 'sill':
      return [{ sprite: CAT_SITTING, x: 26, y: 8 }];
    case 'window':
      return [{ sprite: BIRD, x: 33, y: 5 }];
    case 'armchair':
      return [{ sprite: FRIEND_SIT, x: 49, y: 23 }];
    case 'left':
    case 'right': {
      // In front of a floor item, step aside so part of it still shows.
      const beside = furniture.floorLeft ? ITEMS[furniture.floorLeft]?.[0].length : undefined;
      const x = spot === 'right' ? ROOM_W - 15 : beside ? Math.min(8, beside - 2) : 3;
      return [
        { sprite: SHADOW, x: x - 1, y: 44 },
        { sprite: FRIEND_STAND, x, y: 25 },
      ];
    }
  }
}

export type RoomSize = {
  /** Columns; anything past 64 is extra wall and floor split evenly on both sides. */
  width?: number;
  /** Extra rows of wall above the room, e.g. to reach behind the status bar. */
  top?: number;
};

/**
 * One room frame: furniture by slot (item ids) around John's activity frame,
 * plus visitors, desk decor and hobby props when his `story` is given.
 * The furnished 64×48 room sits centred at the bottom of a `width` × (48 + `top`) canvas.
 */
export function roomFrame(
  john: Frame,
  furniture: Partial<Record<RoomSlot, string>>,
  { width = ROOM_W, top = 0 }: RoomSize = {},
  story?: RoomStory,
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
  const back: Layer[] = [];
  const front: Layer[] = [];
  const onDesk: Layer[] = [];
  if (story) {
    const { life, activity, night } = story;
    if (!(night && life.season === 'summer'))
      layers.push({ sprite: WINDOW_SEASON[life.season], x: 25, y: 4 });
    // Last of the decor, so only someone standing in front hides it.
    decor.push(...ledgeLayers(life.touches));
    for (const hobby of life.props) {
      if (hobby === activity) continue;
      const { front: inFront, ...layer } = PROPS[hobby];
      (inFront ? front : back).push(layer);
    }
    const spots = visitorSpots(story, furniture);
    for (const { spot } of spots) front.push(...visitorLayers(spot, furniture));
    if (life.tree) {
      // In the foreground so furniture never hides it, on whichever side the friend is not standing.
      const x = spots.some((v) => v.spot === 'left') ? ROOM_W - 1 - TREE[0].length : TREE_X;
      front.push({ sprite: TREE, x, y: FLOOR_BOTTOM - TREE.length });
    }
    if (activity === 'working') onDesk.push(...DESK_DECOR[life.desk]);
  }
  return [
    ...shell(Math.max(width, ROOM_W), top),
    ...[
      ...layers,
      ...back,
      ...decor,
      ...front,
      ...john.map((l) => ({ ...l, x: l.x + 16, y: l.y + 15 })),
      ...onDesk,
    ].map(shift),
  ];
}

export { SLOT_ITEMS };
