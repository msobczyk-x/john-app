import { type SkCanvas, Skia } from '@shopify/react-native-skia';

import { composeFrame, type Frame, SCENE_SIZE } from './sprites';

type Grid = (string | null)[][];

/** Paint a color grid, one `scale`-sized square per pixel. */
export function drawGrid(canvas: SkCanvas, grid: Grid, scale: number) {
  const paint = Skia.Paint();
  paint.setAntiAlias(false);
  grid.forEach((row, y) =>
    row.forEach((color, x) => {
      if (!color) return;
      paint.setColor(Skia.Color(color));
      canvas.drawRect(Skia.XYWHRect(x * scale, y * scale, scale, scale), paint);
    }),
  );
}

/** A grid recorded once as a picture, for cheap redraws. */
export function gridPicture(grid: Grid, scale: number) {
  const recorder = Skia.PictureRecorder();
  const width = (grid[0]?.length ?? 0) * scale;
  const canvas = recorder.beginRecording(Skia.XYWHRect(0, 0, width, grid.length * scale));
  drawGrid(canvas, grid, scale);
  return recorder.finishRecordingAsPicture();
}

/** A scene frame as PNG bytes, `scale` device pixels per art pixel. */
export function framePng(frame: Frame, scale: number): Uint8Array | null {
  const size = SCENE_SIZE * scale;
  const surface = Skia.Surface.Make(size, size);
  if (!surface) return null;
  drawGrid(surface.getCanvas(), composeFrame(frame), scale);
  surface.flush();
  return surface.makeImageSnapshot().encodeToBytes();
}
