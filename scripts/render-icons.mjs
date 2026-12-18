// Renders the app icon and splash image from the sprite data in src/ui/pixel/sprites.ts.
// Usage: node --experimental-strip-types scripts/render-icons.mjs
/* eslint-disable no-console */
import { writeFileSync } from 'node:fs';

import { png } from './png.mjs';

const { ICON, ICON_SIZE, SCENES, SCENE_SIZE, composeFrame } = await import(
  new URL('../src/ui/pixel/sprites.ts', import.meta.url).href
);

const out = (name) => new URL(`../assets/images/${name}`, import.meta.url);
writeFileSync(out('icon.png'), png(composeFrame(ICON, ICON_SIZE), 1024 / ICON_SIZE));
writeFileSync(out('splash-icon.png'), png(composeFrame(SCENES.coffee[0], SCENE_SIZE), 8));
writeFileSync(out('favicon.png'), png(composeFrame(ICON, ICON_SIZE), 3));
console.log('Wrote icon.png, splash-icon.png and favicon.png');
