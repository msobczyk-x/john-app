import { Canvas, Picture, Rect } from '@shopify/react-native-skia';
import { useMemo } from 'react';

import type { JohnActivity } from '@/domain/life/schedule';
import { skyPhase } from '@/ui/skia/companion/sky';

import { gridPicture } from './draw';
import { ROOM_H, ROOM_W, roomFrame, type RoomSlot } from './room';
import { composeFrame, SCENES } from './sprites';
import { useFrameLoop } from './useFrameLoop';

const SKY: Record<ReturnType<typeof skyPhase>, { x: string; X: string }> = {
  dawn: { x: '#F1C9A8', X: '#F7E6D2' },
  day: { x: '#BFDDEB', X: '#E6F2F4' },
  dusk: { x: '#E39F7F', X: '#F0CFB3' },
  night: { x: '#1F2340', X: '#3E3A5C' },
};

type Props = {
  activity: JohnActivity;
  furniture: Partial<Record<RoomSlot, string>>;
  hour: number;
  /** Width in points; the room keeps whole pixels, so it may come out a little narrower. */
  width: number;
  accessibilityLabel: string;
};

/** John's apartment with him in the middle doing what his day says. */
export function RoomScene({ activity, furniture, hour, width, accessibilityLabel }: Props) {
  const scale = Math.max(1, Math.floor(width / ROOM_W));
  const night = activity === 'sleeping' || skyPhase(hour) === 'night';
  const sky = SKY[activity === 'sleeping' ? 'night' : skyPhase(hour)];
  const pictures = useMemo(
    () =>
      SCENES[activity].map((frame) =>
        gridPicture(composeFrame(roomFrame(frame, furniture), ROOM_W, ROOM_H, sky), scale),
      ),
    [activity, furniture, sky, scale],
  );
  const index = useFrameLoop(pictures.length);

  return (
    <Canvas
      style={{ width: ROOM_W * scale, height: ROOM_H * scale }}
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
    >
      <Picture picture={pictures[index]} />
      {night ? (
        <Rect
          x={0}
          y={0}
          width={ROOM_W * scale}
          height={ROOM_H * scale}
          color="rgba(24,26,52,0.28)"
        />
      ) : null}
    </Canvas>
  );
}
