export type SkyPhase = 'dawn' | 'day' | 'dusk' | 'night';

/** Window glass colours (palette keys `x` top, `X` bottom) for each part of the day. */
export const SKY: Record<SkyPhase, { x: string; X: string }> = {
  dawn: { x: '#F1C9A8', X: '#F7E6D2' },
  day: { x: '#BFDDEB', X: '#E6F2F4' },
  dusk: { x: '#E39F7F', X: '#F0CFB3' },
  night: { x: '#1F2340', X: '#3E3A5C' },
};

export function skyPhase(hour: number): SkyPhase {
  if (hour >= 5 && hour < 8) return 'dawn';
  if (hour >= 8 && hour < 17) return 'day';
  if (hour >= 17 && hour < 21) return 'dusk';
  return 'night';
}
