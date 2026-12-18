import {
  useDerivedValue,
  useFrameCallback,
  useReducedMotion,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';

const FRAME_MS = 700;

/**
 * The frame to draw, stepped slowly on the UI thread: the scene never
 * re-renders in React, and the canvas redraws only when the frame changes.
 * Holds frame 0 under Reduced Motion.
 */
export function useFrameLoop<T>(frames: T[]): SharedValue<T> {
  const reduceMotion = useReducedMotion();
  const step = useSharedValue(0);
  useFrameCallback(
    ({ timeSinceFirstFrame }) => {
      const next = Math.floor(timeSinceFirstFrame / FRAME_MS);
      if (next !== step.get()) step.set(next);
    },
    !reduceMotion && frames.length > 1,
  );
  return useDerivedValue(
    () => frames[reduceMotion ? 0 : step.get() % frames.length],
    [frames, reduceMotion],
  );
}
