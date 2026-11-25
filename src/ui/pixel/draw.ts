import { type SkCanvas, Skia } from '@shopify/react-native-skia';

import { composeFrame, type Frame, SCENE_SIZE } from './sprites';

/** Paint a frame onto a canvas, one `scale`-sized square per pixel. */
export function drawFrame(canvas: SkCanvas, frame: Frame, scale: number) {
  const grid = composeFrame(frame);
  const paint = Skia.Paint();
  paint.setAntiAlias(false);
  for (let y = 0; y < SCENE_SIZE; y++) {
    for (let x = 0; x < SCENE_SIZE; x++) {
      const color = grid[y][x];
      if (!color) continue;
      paint.setColor(Skia.Color(color));
      canvas.drawRect(Skia.XYWHRect(x * scale, y * scale, scale, scale), paint);
    }
  }
}

/** A frame as PNG bytes, `scale` device pixels per art pixel. */
export function framePng(frame: Frame, scale: number): Uint8Array | null {
  const size = SCENE_SIZE * scale;
  const surface = Skia.Surface.Make(size, size);
  if (!surface) return null;
  drawFrame(surface.getCanvas(), frame, scale);
  surface.flush();
  return surface.makeImageSnapshot().encodeToBytes();
}
