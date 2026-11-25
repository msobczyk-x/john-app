import { Canvas, Picture } from '@shopify/react-native-skia';
import { useMemo } from 'react';

import { gridPicture } from './draw';
import { composeFrame, type Sprite } from './sprites';

/** A single sprite drawn at whole-pixel scale, centered in a `box`-point square. */
export function PixelSprite({ sprite, box }: { sprite: Sprite; box: number }) {
  const w = sprite[0]?.length ?? 0;
  const h = sprite.length;
  const scale = Math.max(1, Math.floor(box / Math.max(w, h)));
  const picture = useMemo(
    () => gridPicture(composeFrame([{ sprite, x: 0, y: 0 }], w, h), scale),
    [sprite, w, h, scale],
  );
  return (
    <Canvas style={{ width: w * scale, height: h * scale }} accessible={false}>
      <Picture picture={picture} />
    </Canvas>
  );
}
