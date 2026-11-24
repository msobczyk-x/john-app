import type { CompanionMood } from './types';

export type SkyPhase = 'dawn' | 'day' | 'dusk' | 'night';

/** Top → bottom gradient behind the garden. Dark-mode variants are dimmer so the scene sits in a dark UI. */
const SKIES: Record<SkyPhase, { light: [string, string]; dark: [string, string] }> = {
  dawn: { light: ['#F1DCC8', '#F7F1E8'], dark: ['#4B3F45', '#6B5A4F'] },
  day: { light: ['#DCE8E4', '#F7F4EE'], dark: ['#3B4A45', '#5A5850'] },
  dusk: { light: ['#E3B697', '#EEDDCB'], dark: ['#4A3529', '#5E4A3C'] },
  night: { light: ['#23263A', '#4A4560'], dark: ['#1B2030', '#33324A'] },
};

export function skyPhase(hour: number): SkyPhase {
  if (hour >= 5 && hour < 8) return 'dawn';
  if (hour >= 8 && hour < 17) return 'day';
  if (hour >= 17 && hour < 21) return 'dusk';
  return 'night';
}

/** A sleepy companion always naps under a night sky, whatever the clock says. */
export function skyFor(hour: number, mood: CompanionMood, dark: boolean) {
  const phase = mood === 'sleepy' ? 'night' : skyPhase(hour);
  return { phase, colors: SKIES[phase][dark ? 'dark' : 'light'] };
}
