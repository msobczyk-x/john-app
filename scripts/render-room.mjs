// Renders preview PNGs of John's room for a few life states, to eyeball the art.
// Usage: pnpm room <out-dir>
/* eslint-disable no-console */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { png } from './png.mjs';

const { SCENES, composeFrame } = await import(
  new URL('../src/ui/pixel/sprites.ts', import.meta.url).href
);
const { ROOM_H, ROOM_W, roomFrame } = await import(
  new URL('../src/ui/pixel/room.ts', import.meta.url).href
);
const { SKY } = await import(new URL('../src/ui/pixel/sky.ts', import.meta.url).href);

const out = process.argv[2];
if (!out) {
  console.error('Usage: pnpm room <out-dir>');
  process.exit(1);
}
mkdirSync(out, { recursive: true });

const ALL = {
  visitors: ['cat', 'friend', 'bird'],
  desk: 2,
  props: ['reading', 'guitar', 'training', 'painting', 'gardening'],
  season: 'autumn',
  tree: false,
  touches: [],
};
const FURNISHED = {
  floorLeft: 'plant-small',
  floorRight: 'bookshelf',
  wallLeft: 'poster',
  wallRight: 'clock',
  window: 'curtains',
  rug: 'rug-striped',
  ceiling: 'string-lights',
  shelf: 'radio',
};
const PACKED = {
  floorLeft: 'monstera',
  floorRight: 'armchair',
  wallLeft: 'painting',
  wallRight: 'wall-shelf',
  window: 'window-plants',
  rug: 'rug-round',
  ceiling: 'pendant',
  shelf: 'trophy',
};
const NEW_ITEMS = {
  floorLeft: 'cactus',
  floorRight: 'piano',
  wallLeft: 'world-map',
  wallRight: 'mirror',
  window: 'blinds',
  rug: 'rug-moss',
  ceiling: 'paper-lantern',
  shelf: 'fishbowl',
};
const NEW_ITEMS_ALT = {
  ...NEW_ITEMS,
  floorLeft: 'beanbag',
  floorRight: 'side-table',
  wallLeft: 'photo-frames',
};
const ALT = {
  ...FURNISHED,
  floorLeft: 'floor-lamp',
  floorRight: 'record-player',
  wallRight: 'neon',
};

/** name → [activity, furniture, life | undefined] */
const CASES = {
  'working-all': ['working', FURNISHED, ALL],
  'working-desk1': [
    'working',
    FURNISHED,
    { visitors: ['cat'], desk: 1, props: [], season: 'autumn', tree: false, touches: [] },
  ],
  'working-packed': ['working', PACKED, ALL],
  empty: ['working', {}, undefined],
  'empty-life': ['idle', {}, ALL],
  'reading-props': ['reading', FURNISHED, { ...ALL, visitors: ['cat'] }],
  'painting-all': ['painting', ALT, ALL],
  'guitar-packed': ['guitar', PACKED, ALL],
  'training-alt': ['training', ALT, ALL],
  'sleeping-all': ['sleeping', FURNISHED, ALL],
  'coffee-left-only': ['coffee', { ...FURNISHED, floorLeft: undefined }, ALL],
  'vacation-all': ['vacation', PACKED, ALL],
  'winter-tree': ['working', FURNISHED, { ...ALL, season: 'winter', tree: true }],
  'winter-tree-packed': ['guitar', PACKED, { ...ALL, season: 'winter', tree: true }],
  'winter-tree-night': ['sleeping', ALT, { ...ALL, season: 'winter', tree: true }],
  'winter-tree-friend-right': [
    'working',
    { ...FURNISHED, floorRight: undefined },
    { ...ALL, season: 'winter', tree: true },
  ],
  'gardening-new-items': ['gardening', NEW_ITEMS, { ...ALL, props: ['gardening'] }],
  'working-new-items-alt': ['working', NEW_ITEMS_ALT, { ...ALL, props: ['gardening', 'reading'] }],
  spring: ['coffee', FURNISHED, { ...ALL, season: 'spring' }],
  summer: ['working', ALT, { ...ALL, season: 'summer' }],
  'summer-night': ['sleeping', FURNISHED, { ...ALL, season: 'summer' }],
  'goals-first': ['working', FURNISHED, { ...ALL, touches: [{ goal: 'sleep-better', level: 1 }] }],
  'goals-three': [
    'idle',
    PACKED,
    {
      ...ALL,
      touches: [
        { goal: 'sleep-better', level: 3 },
        { goal: 'focus-work', level: 2 },
        { goal: 'be-present', level: 1 },
      ],
    },
  ],
  'goals-others-lamp': [
    'reading',
    ALT,
    {
      ...ALL,
      touches: [
        { goal: 'scroll-less', level: 2 },
        { goal: 'more-hobby', level: 3 },
      ],
    },
  ],
};

const SCALE = 6;
const GAP = 2;
const grids = [];
for (const [name, [activity, furniture, life]] of Object.entries(CASES)) {
  const night = activity === 'sleeping';
  const frame = roomFrame(SCENES[activity][0], furniture, {}, life && { life, activity, night });
  const grid = composeFrame(frame, ROOM_W, ROOM_H, activity === 'sleeping' ? SKY.night : SKY.day);
  grids.push(grid);
  writeFileSync(join(out, `${name}.png`), png(grid, SCALE, [255, 255, 255]));
}

// Every case on one sheet, three to a row.
const perRow = 3;
const rowsCount = Math.ceil(grids.length / perRow);
const sheet = Array.from({ length: rowsCount * (ROOM_H + GAP) }, () =>
  new Array(perRow * (ROOM_W + GAP)).fill('#FFFFFF'),
);
grids.forEach((grid, i) => {
  const ox = (i % perRow) * (ROOM_W + GAP);
  const oy = Math.floor(i / perRow) * (ROOM_H + GAP);
  grid.forEach((row, y) => row.forEach((c, x) => (sheet[oy + y][ox + x] = c)));
});
writeFileSync(join(out, 'sheet.png'), png(sheet, 4, [255, 255, 255]));
console.log(`Wrote ${grids.length} rooms and sheet.png to ${out}`);
