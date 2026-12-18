import { Canvas, Picture, Rect } from '@shopify/react-native-skia';
import { useMemo } from 'react';
import { View } from 'react-native';

import type { RoomLife } from '@/domain/life/room';
import type { JohnActivity } from '@/domain/life/schedule';

import { gridPicture } from './draw';
import { ROOM_H, ROOM_W, roomFrame, type RoomSlot } from './room';
import { SKY, skyPhase } from './sky';
import { composeFrame, PALETTE, SCENES } from './sprites';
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
  /** Visitors, desk and hobby props from John's life; without it the room is just furnished. */
  life?: RoomLife;
  accessibilityLabel: string;
};

const NIGHT_TINT = { rgb: [24, 26, 52], alpha: 0.28 } as const;

function isNight(activity: JohnActivity, hour: number) {
  return activity === 'sleeping' || skyPhase(hour) === 'night';
}

/**
 * The colour of the room's top edge as drawn (night tint included), so the
 * space above a bleeding room (e.g. iOS overscroll) can match it.
 */
export function roomTopColor(activity: JohnActivity, hour: number): string {
  const base = PALETTE.j;
  if (!isNight(activity, hour)) return base;
  const channels = [1, 3, 5].map((i, k) => {
    const value = parseInt(base.slice(i, i + 2), 16);
    return Math.round(value * (1 - NIGHT_TINT.alpha) + NIGHT_TINT.rgb[k] * NIGHT_TINT.alpha);
  });
  return `rgb(${channels.join(',')})`;
}

/** John's apartment with him in the middle doing what his day says. */
export function RoomScene({
  activity,
  furniture,
  hour,
  width,
  bleed,
  life,
  accessibilityLabel,
}: Props) {
  const scale = Math.max(1, Math.floor(width / ROOM_W));
  const cols = bleed ? Math.ceil(width / scale) : ROOM_W;
  const top = bleed ? Math.ceil(bleed.top / scale) : 0;
  const rowsTotal = ROOM_H + top;
  const night = isNight(activity, hour);
  const sky = SKY[activity === 'sleeping' ? 'night' : skyPhase(hour)];
  const pictures = useMemo(
    () =>
      SCENES[activity].map((frame) =>
        gridPicture(
          composeFrame(
            roomFrame(frame, furniture, { width: cols, top }, life && { life, activity, night }),
            cols,
            rowsTotal,
            sky,
          ),
          scale,
        ),
      ),
    [activity, furniture, life, night, sky, scale, cols, top, rowsTotal],
  );
  const picture = useFrameLoop(pictures);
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
        <Picture picture={picture} />
        {night ? (
          <Rect
            x={0}
            y={0}
            width={canvasWidth}
            height={height}
            color={`rgba(${NIGHT_TINT.rgb.join(',')},${NIGHT_TINT.alpha})`}
          />
        ) : null}
      </Canvas>
    </View>
  );
}
