import { Canvas, Picture } from '@shopify/react-native-skia';
import { useMemo } from 'react';

import { gridPicture } from './draw';
import { composeFrame, type SceneName, SCENES, SCENE_SIZE } from './sprites';
import { useFrameLoop } from './useFrameLoop';

type Props = {
  scene: SceneName;
  /** Rendered width and height in points; rounded down to whole pixels per art pixel. */
  size: number;
  accessibilityLabel?: string;
};

/** One of John's activities on its own, looping its frames slowly. */
export function PixelScene({ scene, size, accessibilityLabel }: Props) {
  const scale = Math.max(1, Math.floor(size / SCENE_SIZE));
  const pictures = useMemo(
    () => SCENES[scene].map((frame) => gridPicture(composeFrame(frame), scale)),
    [scene, scale],
  );
  const index = useFrameLoop(pictures.length);
  const side = SCENE_SIZE * scale;
  return (
    <Canvas
      style={{ width: side, height: side }}
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
    >
      <Picture picture={pictures[index]} />
    </Canvas>
  );
}
