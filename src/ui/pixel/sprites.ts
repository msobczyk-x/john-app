/**
 * John's pixel art as text grids: one character per pixel, `.` is transparent
 * and every other character is a key in PALETTE. The same data feeds the Skia
 * scene and the PNG frames the iOS shield shows.
 */

export const PALETTE: Record<string, string> = {
  k: '#2B2118', // outline
  s: '#F2C8A0', // skin
  S: '#D9A27A', // skin shadow
  r: '#F0A08A', // blush
  m: '#B5654B', // mouth
  e: '#2B2118', // eyes
  h: '#5B3A24', // hair
  H: '#7A5236', // hair highlight
  c: '#5E8C68', // shirt
  C: '#46705A', // shirt shadow
  p: '#3A4A6B', // trousers
  b: '#4A3428', // shoes
  w: '#FFFFFF',
  d: '#B9855A', // wood
  D: '#8A5E3B', // dark wood
  l: '#C9CED6', // laptop
  L: '#8D95A3', // laptop dark
  y: '#F4EBDD', // cream (mug, pages, pillow)
  v: '#E2DDD3', // steam
  u: '#D08A3E', // guitar
  U: '#8E5A26', // guitar dark
  n: '#B84A3E', // book cover
  i: '#7B8494', // iron
  a: '#FBF7EF', // canvas
  R: '#D9534F',
  G: '#5CB85C',
  O: '#F0AD4E',
  B: '#6C8FC7', // blanket
  W: '#8FAAD6', // blanket light
  z: '#8FA3C8', // sleep Zs
  f: '#5C9A5A', // leaf
  F: '#3F7A45', // leaf dark
  t: '#C4693F', // terracotta
  T: '#9A4E2E', // terracotta dark
  Y: '#FFE3A1', // warm light
  j: '#EADCC6', // wall
  J: '#DDCBB0', // wall shade
  q: '#C08D60', // floor
  Q: '#AE7B50', // floor dark
  x: '#DCE8E4', // sky top (overridden by time of day)
  X: '#F7F4EE', // sky bottom (overridden by time of day)
  V: '#FF7AB0', // neon
  K: '#26211D', // vinyl
  E: '#D9AE45', // gold
  A: '#8CC7E8', // water
  M: '#6F8FB0', // mountains
  I: '#C76B5B', // red fabric
  N: '#C98A5E', // armchair
  g: '#A6683F', // armchair dark
  '1': '#7D98B8', // blue fabric
  Z: '#2E2A3A', // friend's hair
  P: '#D9B44A', // friend's jumper
  o: 'rgba(43,33,24,0.18)', // ground shadow
  '2': '#F6C1D1', // blossom
  '3': '#E58FA8', // blossom dark
};

export type Sprite = readonly string[];
export type Layer = { sprite: Sprite; x: number; y: number };
export type Frame = readonly Layer[];

export const SCENE_SIZE = 32;

const HEAD: Sprite = [
  '..kkkkkkkk..',
  '.khhHHhhhhk.',
  'khhhhhhhhhhk',
  'khhssshhhhhk',
  'khsssssssshk',
  'kssessssessk',
  'kssessssessk',
  'ksrssssssrsk',
  'kssssmmssssk',
  '.kssssssssk.',
  '..kkkkkkkk..',
];

const HEAD_BLINK: Sprite = [...HEAD.slice(0, 5), 'kssssssssssk', 'kskksssskksk', ...HEAD.slice(7)];

const HEAD_DOWN: Sprite = [...HEAD.slice(0, 5), 'kssssssssssk', 'ksseesseessk', ...HEAD.slice(7)];

const HEAD_SUNGLASSES: Sprite = [
  ...HEAD.slice(0, 5),
  'kKKKKkkKKKKk',
  'ksKKKssKKKsk',
  ...HEAD.slice(7),
];

const BODY_STAND: Sprite = [
  '.kcccccccck.',
  'kcccccccccck',
  'kcCccccccCck',
  'kcCccccccCck',
  'ksCccccccCsk',
  '.kppppppppk.',
  '.kpppkkpppk.',
  '.kppk..kppk.',
  '.kbbk..kbbk.',
  '.kkkk..kkkk.',
];

/** Arms raised: the hands sit at shoulder height. */
const BODY_STAND_ARMS_UP: Sprite = [
  'skcccccccks',
  'kcccccccccck',
  'kcCccccccCck',
  'kcCccccccCck',
  'kcCccccccCck',
  ...BODY_STAND.slice(5),
].map((row) => row.padEnd(12, '.'));

const BODY_SIT: Sprite = [
  '.kcccccccck.',
  'kcccccccccck',
  'kcCccccccCck',
  'kcCccccccCck',
  'ksCccccccCsk',
  'kppppppppppk',
  'kppppppppppk',
  '.kbbk..kbbk.',
  '.kkkk..kkkk.',
];

const SHADOW: Sprite = ['..oooooooooo..', 'oooooooooooooo'];

const MUG: Sprite = ['kkkk.', 'kyykk', 'kyyk.', 'kkkk.'];
const STEAM_A: Sprite = ['.v.', 'v..', '.v.'];
const STEAM_B: Sprite = ['v..', '.v.', 'v..'];

const DESK: Sprite = [
  'kkkkkkkkkkkkkkkkkkkkkk',
  'kddddddddddddddddddddk',
  'kDDDDDDDDDDDDDDDDDDDDk',
  'kkkkkkkkkkkkkkkkkkkkkk',
  '.kDk..............kDk.',
  '.kDk..............kDk.',
  '.kDk..............kDk.',
  '.kkk..............kkk.',
];

const LAPTOP: Sprite = ['kkkkkkkk', 'kLLLLLLk', 'kLLwwLLk', 'kLLLLLLk', 'kllllllk', 'kkkkkkkk'];
const HAND: Sprite = ['s'];

const STOOL: Sprite = ['kkkkkkkkkk', 'kddddddddk', 'kDk....kDk', 'kDk....kDk', 'kkk....kkk'];

const BOOK: Sprite = [
  'kkkkkkkkkk',
  'knnnnnnnnk',
  'knnyyyynnk',
  'knnnnnnnnk',
  'knnnnnnnnk',
  'kkkkkkkkkk',
];

const GUITAR: Sprite = [
  '............kk',
  '...........kUk',
  '..........kUk.',
  '.kkkk....kUk..',
  'kuuuukk.kUk...',
  'kuuUuuukUk....',
  'kuuUUuuk......',
  'kuuuuuuk......',
  '.kkkkkk.......',
];

const DUMBBELL: Sprite = ['kk.kk', 'kiiik', 'kk.kk'];

const EASEL: Sprite = [
  'kkkkkkkkkk',
  'kaaaaaaaak',
  'kaRRaaGGak',
  'kaRaaaaGak',
  'kaaaOOaaak',
  'kaaaOOaaak',
  'kaaaaaaaak',
  'kkkkkkkkkk',
  '..kd..dk..',
  '..kd..dk..',
  '.kd....dk.',
  '.kd....dk.',
  'kd......dk',
];

const BRUSH: Sprite = ['O', 'k', 'k', 's'];

const WATERING_CAN: Sprite = [
  '..kkk.....',
  '.k...k....',
  'kiiiiik..k',
  'kiiiiiikk.',
  'kiiiiik...',
  '.kkkkk....',
];
const DROPS_A: Sprite = ['A..', '..A', 'A..'];
const DROPS_B: Sprite = ['..A', 'A..', '..A'];
const POT_STEM: Sprite = ['kkkkkkkkkk', 'kttttttttk', '.kTTTTTTk.', '.kttttttk.', '..kkkkkk..'];
const SPROUT: Sprite = ['..........', '...fFf.f..', '.f..F.fF..', '.Ff.F.F...', '..FfFF....'];
const BLOOM: Sprite = ['....R.....', '...RYRf...', '.f..F.fF..', '.Ff.F.F...', '..FfFF....'];

const PILLOW: Sprite = ['.kkkkkkkkk.', 'kyyyyyyyyyk', 'kyyyyyyyyyk', 'kyyyyyyyyyk', '.kkkkkkkkk.'];

const BED: Sprite = [
  'kk............................',
  'kDk...........................',
  'kDk...........................',
  'kDk...........................',
  'kDkkkkkkkkkkkkkkkkkkkkkkkkkkkk',
  'kDddddddddddddddddddddddddddDk',
  'kDDDDDDDDDDDDDDDDDDDDDDDDDDDDk',
  'kkkkkkkkkkkkkkkkkkkkkkkkkkkkkk',
  '.kDk....................kDk...',
  '.kkk....................kkk...',
];

const BLANKET: Sprite = [
  '.kkkkkkkkkkkkkkkkkk',
  'kWWWWWWWWWWWWWWWWWk',
  'kBBBBBBBBBBBBBBBBBk',
  'kBBBBBBBBBBBBBBBBBk',
  'kBBBBBBBBBBBBBBBBBk',
];

const SUITCASE: Sprite = [
  '..kkkk..',
  '..k..k..',
  'kkkkkkkk',
  'kOOOOOOk',
  'kOEOOEOk',
  'kOOOOOOk',
  'kOEOOEOk',
  'kkkkkkkk',
];

const ZED: Sprite = ['zzzz', '..z.', '.z..', 'zzzz'];
const ZED_SMALL: Sprite = ['zz', 'zz'];

function standing(head: Sprite, extra: Layer[] = [], body: Sprite = BODY_STAND): Frame {
  return [
    { sprite: SHADOW, x: 9, y: 29 },
    { sprite: body, x: 10, y: 20 },
    { sprite: head, x: 10, y: 9 },
    ...extra,
  ];
}

function seatedOnStool(head: Sprite, extra: Layer[]): Frame {
  return [
    { sprite: SHADOW, x: 9, y: 29 },
    { sprite: STOOL, x: 11, y: 25 },
    { sprite: BODY_SIT, x: 10, y: 20 },
    { sprite: head, x: 10, y: 9 },
    ...extra,
  ];
}

export const ICON_SIZE = 16;

/** App icon: John's face and shoulders on his warm wall colour, full bleed (iOS masks the corners). */
export const ICON: Frame = [
  { sprite: Array.from({ length: ICON_SIZE }, () => 'j'.repeat(ICON_SIZE)), x: 0, y: 0 },
  { sprite: BODY_STAND.slice(0, 3), x: 2, y: 13 },
  { sprite: HEAD, x: 2, y: 3 },
];

export type SceneName =
  | 'coffee'
  | 'working'
  | 'reading'
  | 'guitar'
  | 'training'
  | 'painting'
  | 'gardening'
  | 'sleeping'
  | 'idle'
  | 'vacation';

/** Two frames per activity, played in a slow loop. */
export const SCENES: Record<SceneName, readonly Frame[]> = {
  idle: [standing(HEAD), standing(HEAD_BLINK)],
  vacation: [
    standing(HEAD_SUNGLASSES, [{ sprite: SUITCASE, x: 21, y: 22 }]),
    standing(HEAD_SUNGLASSES, [{ sprite: SUITCASE, x: 21, y: 21 }]),
  ],
  coffee: [
    standing(HEAD, [
      { sprite: MUG, x: 21, y: 22 },
      { sprite: STEAM_A, x: 22, y: 18 },
    ]),
    standing(HEAD_BLINK, [
      { sprite: MUG, x: 21, y: 22 },
      { sprite: STEAM_B, x: 22, y: 18 },
    ]),
  ],
  working: [
    [
      { sprite: BODY_SIT, x: 10, y: 16 },
      { sprite: HEAD_DOWN, x: 10, y: 5 },
      { sprite: DESK, x: 5, y: 22 },
      { sprite: LAPTOP, x: 12, y: 16 },
      { sprite: HAND, x: 11, y: 21 },
      { sprite: HAND, x: 20, y: 20 },
    ],
    [
      { sprite: BODY_SIT, x: 10, y: 16 },
      { sprite: HEAD_DOWN, x: 10, y: 5 },
      { sprite: DESK, x: 5, y: 22 },
      { sprite: LAPTOP, x: 12, y: 16 },
      { sprite: HAND, x: 11, y: 20 },
      { sprite: HAND, x: 20, y: 21 },
    ],
  ],
  reading: [
    seatedOnStool(HEAD_DOWN, [{ sprite: BOOK, x: 11, y: 20 }]),
    seatedOnStool(HEAD_BLINK, [{ sprite: BOOK, x: 11, y: 20 }]),
  ],
  guitar: [
    seatedOnStool(HEAD, [
      { sprite: GUITAR, x: 7, y: 19 },
      { sprite: HAND, x: 12, y: 24 },
      { sprite: HAND, x: 18, y: 21 },
    ]),
    seatedOnStool(HEAD_BLINK, [
      { sprite: GUITAR, x: 7, y: 19 },
      { sprite: HAND, x: 12, y: 25 },
      { sprite: HAND, x: 18, y: 21 },
    ]),
  ],
  training: [
    standing(HEAD, [
      { sprite: DUMBBELL, x: 8, y: 23 },
      { sprite: DUMBBELL, x: 19, y: 23 },
    ]),
    standing(
      HEAD_BLINK,
      [
        { sprite: DUMBBELL, x: 8, y: 18 },
        { sprite: DUMBBELL, x: 19, y: 18 },
      ],
      BODY_STAND_ARMS_UP,
    ),
  ],
  painting: [
    [
      { sprite: SHADOW, x: 3, y: 29 },
      { sprite: BODY_STAND, x: 4, y: 20 },
      { sprite: HEAD, x: 4, y: 9 },
      { sprite: EASEL, x: 19, y: 17 },
      { sprite: BRUSH, x: 15, y: 21 },
    ],
    [
      { sprite: SHADOW, x: 3, y: 29 },
      { sprite: BODY_STAND, x: 4, y: 20 },
      { sprite: HEAD_BLINK, x: 4, y: 9 },
      { sprite: EASEL, x: 19, y: 17 },
      { sprite: BRUSH, x: 16, y: 19 },
    ],
  ],
  gardening: [
    [
      { sprite: SHADOW, x: 3, y: 29 },
      { sprite: BODY_STAND, x: 4, y: 20 },
      { sprite: HEAD_DOWN, x: 4, y: 9 },
      { sprite: WATERING_CAN, x: 14, y: 19 },
      { sprite: HAND, x: 15, y: 20 },
      { sprite: DROPS_A, x: 23, y: 18 },
      { sprite: SPROUT, x: 21, y: 20 },
      { sprite: POT_STEM, x: 21, y: 25 },
    ],
    [
      { sprite: SHADOW, x: 3, y: 29 },
      { sprite: BODY_STAND, x: 4, y: 20 },
      { sprite: HEAD_BLINK, x: 4, y: 9 },
      { sprite: WATERING_CAN, x: 14, y: 19 },
      { sprite: HAND, x: 15, y: 20 },
      { sprite: DROPS_B, x: 23, y: 18 },
      { sprite: BLOOM, x: 21, y: 20 },
      { sprite: POT_STEM, x: 21, y: 25 },
    ],
  ],
  sleeping: [
    [
      { sprite: BED, x: 1, y: 18 },
      { sprite: PILLOW, x: 3, y: 17 },
      { sprite: HEAD_BLINK, x: 3, y: 12 },
      { sprite: BLANKET, x: 11, y: 17 },
      { sprite: ZED, x: 17, y: 8 },
      { sprite: ZED_SMALL, x: 15, y: 13 },
    ],
    [
      { sprite: BED, x: 1, y: 18 },
      { sprite: PILLOW, x: 3, y: 17 },
      { sprite: HEAD_BLINK, x: 3, y: 12 },
      { sprite: BLANKET, x: 11, y: 17 },
      { sprite: ZED, x: 20, y: 5 },
      { sprite: ZED_SMALL, x: 16, y: 11 },
    ],
  ],
};

/** Flatten a frame into a grid of colors (null = transparent); `colors` overrides palette entries. */
export function composeFrame(
  frame: Frame,
  width = SCENE_SIZE,
  height = width,
  colors: Record<string, string> = {},
): (string | null)[][] {
  const grid: (string | null)[][] = Array.from({ length: height }, () =>
    new Array<string | null>(width).fill(null),
  );
  for (const { sprite, x, y } of frame) {
    sprite.forEach((row, dy) => {
      for (let dx = 0; dx < row.length; dx++) {
        const key = row[dx];
        if (key === '.') continue;
        const gx = x + dx;
        const gy = y + dy;
        if (gx < 0 || gy < 0 || gx >= width || gy >= height) continue;
        grid[gy][gx] = colors[key] ?? PALETTE[key] ?? null;
      }
    });
  }
  return grid;
}

/** Every sprite used by the scenes, for integrity checks. */
export function allLayers(): Layer[] {
  return Object.values(SCENES).flatMap((frames) => frames.flatMap((f) => [...f]));
}
