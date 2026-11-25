import { Canvas, Picture, Rect } from '@shopify/react-native-skia';
import { useMemo } from 'react';
import { View } from 'react-native';

import type { JohnActivity } from '@/domain/life/schedule';

import { gridPicture } from './draw';
import { ROOM_H, ROOM_W, roomFrame, type RoomSlot } from './room';
import { SKY, skyPhase } from './sky';
import { composeFrame, SCENES } from './sprites';
import { useFrameLoop } from './useFrameLoop';

type Props = {
  activity: JohnActivity;
  furniture: Partial<Record<RoomSlot, string>>;
  hour: number;
  /** Width in points. */
  width: number;
  /**
   * Fill the whole width with extra wall and floor instead of shrinking to whole
   * 64-column multiples, and extend the wall this many points upwards (e.g. the
   * safe-area top inset).
   */
  bleed?: { top: number };
  accessibilityLabel: string;
};

/** John's apartment with him in the middle doing what his day says. */
export function RoomScene({ activity, furniture, hour, width, bleed, accessibilityLabel }: Props) {
  const scale = Math.max(1, Math.floor(width / ROOM_W));
  const cols = bleed ? Math.ceil(width / scale) : ROOM_W;
  const top = bleed ? Math.ceil(bleed.top / scale) : 0;
  const rowsTotal = ROOM_H + top;
  const night = activity === 'sleeping' || skyPhase(hour) === 'night';
  const sky = SKY[activity === 'sleeping' ? 'night' : skyPhase(hour)];
  const pictures = useMemo(
    () =>
      SCENES[activity].map((frame) =>
        gridPicture(
          composeFrame(roomFrame(frame, furniture, { width: cols, top }), cols, rowsTotal, sky),
          scale,
        ),
      ),
    [activity, furniture, sky, scale, cols, top, rowsTotal],
  );
  const index = useFrameLoop(pictures.length);
  const canvasWidth = cols * scale;
  const height = rowsTotal * scale;

  return (
    // Bleeding rooms are a few points wider than the screen; centre and clip the overflow.
    <View style={{ width: bleed ? width : canvasWidth, height, overflow: 'hidden' }}>
      <Canvas
        style={{ width: canvasWidth, height, marginLeft: bleed ? (width - canvasWidth) / 2 : 0 }}
        accessibilityRole="image"
        accessibilityLabel={accessibilityLabel}
      >
        <Picture picture={pictures[index]} />
        {night ? (
          <Rect x={0} y={0} width={canvasWidth} height={height} color="rgba(24,26,52,0.28)" />
        ) : null}
      </Canvas>
    </View>
  );
}
