import { useEffect, useState } from 'react';
import { useReducedMotion } from 'react-native-reanimated';

const FRAME_MS = 700;

/** Index of the frame to show; steps slowly, and holds frame 0 under Reduced Motion. */
export function useFrameLoop(count: number): number {
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (reduceMotion || count < 2) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % count), FRAME_MS);
    return () => clearInterval(id);
  }, [count, reduceMotion]);
  return reduceMotion ? 0 : index % Math.max(1, count);
}
