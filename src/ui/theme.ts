import { useColorScheme } from 'react-native';
import { Easing, type WithSpringConfig } from 'react-native-reanimated';

export type Palette = Record<
  | 'ink'
  | 'inkSecondary'
  | 'inkMuted'
  | 'surface'
  | 'card'
  | 'raised'
  | 'hairline'
  | 'accent'
  | 'accentInk'
  | 'accentSoft'
  | 'success'
  | 'warning'
  | 'danger',
  string
>;

/** Warm neutrals from a windowsill garden; moss is the one accent. */
export const palette: Palette = {
  ink: '#1F1B16',
  inkSecondary: '#5E554A',
  inkMuted: '#7B7266',
  surface: '#F7F4EE',
  card: '#FDFBF7',
  raised: '#EFE9DF',
  hairline: 'rgba(31,27,22,0.08)',
  accent: '#3F6B3A',
  accentInk: '#FFFFFF',
  accentSoft: '#EFE9DF',
  success: '#5E8C4A',
  warning: '#C98A2B',
  danger: '#B4532A',
};

export const darkPalette: Palette = {
  ink: '#EFE9DE',
  inkSecondary: '#AAA398',
  inkMuted: '#8A847A',
  surface: '#161513',
  card: '#1C1A18',
  raised: '#262421',
  hairline: 'rgba(239,233,222,0.08)',
  accent: '#8DB57F',
  accentInk: '#161513',
  accentSoft: '#262421',
  success: '#7FB069',
  warning: '#D9A441',
  danger: '#D9774F',
};

export const radius = { sm: 8, md: 12, lg: 16, pill: 999 } as const;
export const space = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 } as const;

/** The one easing curve for UI motion. */
export const ease = Easing.bezier(0.22, 1, 0.36, 1);
export const durations = { press: 150, enter: 360, stagger: 50 } as const;

export const springs = {
  /** Press feedback: fast and tight. */
  snappy: { damping: 18, stiffness: 320, mass: 0.6 },
  /** Character motion only (companion, egg): playful overshoot. */
  bouncy: { damping: 9, stiffness: 180, mass: 0.8 },
  /** Mood/colour transitions: slow and soft. */
  gentle: { damping: 20, stiffness: 60, mass: 1 },
} satisfies Record<string, WithSpringConfig>;

/** Inputs and selectable options: a hairline at rest, a moss edge and raised fill when chosen. */
export function fieldStyle(colors: Palette, active = false) {
  return {
    borderWidth: 1,
    borderRadius: 10,
    backgroundColor: active ? colors.raised : colors.card,
    borderColor: active ? colors.accent : colors.hairline,
  } as const;
}

export function useTheme() {
  const scheme = useColorScheme();
  const dark = scheme === 'dark';
  return { dark, colors: dark ? darkPalette : palette };
}

export type Theme = ReturnType<typeof useTheme>;
