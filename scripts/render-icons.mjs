// Renders the app icon and splash image from the sprite data in src/ui/pixel/sprites.ts.
// Usage: node --experimental-strip-types scripts/render-icons.mjs
/* eslint-disable no-console */
import { Buffer } from 'node:buffer';
import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

const { ICON, ICON_SIZE, SCENES, SCENE_SIZE, composeFrame } = await import(
  new URL('../src/ui/pixel/sprites.ts', import.meta.url).href
);

function rgba(color) {
  if (!color) return [0, 0, 0, 0];
  if (color.startsWith('#')) {
    return [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16)).concat(255);
  }
  const [r, g, b, a] = color.match(/[\d.]+/g).map(Number);
  return [r, g, b, Math.round(a * 255)];
}

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

function crc32(buf) {
  let c = 0xffffffff;
  for (const byte of buf) c = CRC_TABLE[(c ^ byte) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([length, body, crc]);
}

/** A color grid as a PNG, `scale` pixels per art pixel, optionally on a solid background. */
function png(grid, scale, background) {
  const h = grid.length * scale;
  const w = grid[0].length * scale;
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let [r, g, b, a] = rgba(grid[Math.floor(y / scale)][Math.floor(x / scale)]);
      if (background && a < 255) {
        const t = a / 255;
        [r, g, b] = [r, g, b].map((v, i) => Math.round(v * t + background[i] * (1 - t)));
        a = 255;
      }
      raw.set([r, g, b, a], y * (w * 4 + 1) + 1 + x * 4);
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr.set([8, 6, 0, 0, 0], 8);
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const out = (name) => new URL(`../assets/images/${name}`, import.meta.url);
writeFileSync(out('icon.png'), png(composeFrame(ICON, ICON_SIZE), 1024 / ICON_SIZE));
writeFileSync(out('splash-icon.png'), png(composeFrame(SCENES.coffee[0], SCENE_SIZE), 8));
writeFileSync(out('favicon.png'), png(composeFrame(ICON, ICON_SIZE), 3));
console.log('Wrote icon.png, splash-icon.png and favicon.png');
