// Renders "a day with John" as an animated GIF for the README, straight from the sprite data.
// Usage: pnpm day <out.gif>   (needs ffmpeg on PATH)
/* eslint-disable no-console */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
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
  console.error('Usage: pnpm day <out.gif>');
  process.exit(1);
}

const SCALE = 8;
/** Matches the app's frame step (useFrameLoop). */
const FRAME_MS = 700;
/** Frame swaps per scene before the day moves on. */
const STEPS = 4;
/** RoomScene's night tint. */
const NIGHT = { rgb: [24, 26, 52], alpha: 0.28 };

const FURNITURE = {
  floorLeft: 'monstera',
  floorRight: 'bookshelf',
  wallLeft: 'world-map',
  wallRight: 'clock',
  window: 'curtains',
  rug: 'rug-striped',
  ceiling: 'string-lights',
  shelf: 'radio',
};
const life = (visitors) => ({
  visitors,
  desk: 1,
  props: [],
  season: 'winter',
  tree: true,
  touches: [],
});

/** John's day, morning to night: [activity, sky, visitors]. */
const DAY = [
  ['coffee', 'dawn', ['cat']],
  ['working', 'day', ['cat', 'bird']],
  ['gardening', 'dusk', ['cat', 'friend']],
  ['guitar', 'dusk', ['friend']],
  ['sleeping', 'night', ['cat']],
];

function tint(grid) {
  return grid.map((row) =>
    row.map((c) => {
      if (!c || !c.startsWith('#')) return c;
      const mixed = [1, 3, 5].map((i, k) => {
        const v = parseInt(c.slice(i, i + 2), 16);
        return Math.round(v * (1 - NIGHT.alpha) + NIGHT.rgb[k] * NIGHT.alpha);
      });
      return `#${mixed.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
    }),
  );
}

const dir = mkdtempSync(join(tmpdir(), 'john-day-'));
let n = 0;
for (const [activity, sky, visitors] of DAY) {
  const night = sky === 'night';
  for (let step = 0; step < STEPS; step++) {
    const frames = SCENES[activity];
    const scene = frames[step % frames.length];
    const grid = composeFrame(
      roomFrame(scene, FURNITURE, {}, { life: life(visitors), activity, night }),
      ROOM_W,
      ROOM_H,
      SKY[sky],
    );
    const name = `f${String(n++).padStart(3, '0')}.png`;
    writeFileSync(join(dir, name), png(night ? tint(grid) : grid, SCALE, [255, 255, 255]));
  }
}

const fps = 1000 / FRAME_MS;
execFileSync('ffmpeg', [
  '-loglevel',
  'error',
  '-y',
  '-framerate',
  String(fps),
  '-i',
  join(dir, 'f%03d.png'),
  '-filter_complex',
  '[0:v]split[a][b];[a]palettegen=reserve_transparent=0:stats_mode=full[p];[b][p]paletteuse=dither=none',
  '-loop',
  '0',
  out,
]);
rmSync(dir, { recursive: true, force: true });
console.log(`Wrote ${n} frames of John's day to ${out}`);
