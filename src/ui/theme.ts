import { useColorScheme } from 'react-native';
import type { WithSpringConfig } from 'react-native-reanimated';

export type Palette = Record<
  | 'ink'
  | 'inkMuted'
  | 'surface'
  | 'card'
  | 'accent'
  | 'accentSoft'
  | 'success'
  | 'warning'
  | 'danger',
  string
>;

export const palette: Palette = {
  ink: '#1E1D4A',
  inkMuted: '#6B6A8F',
  surface: '#F7F6FF',
  card: '#FFFFFF',
  accent: '#5E5CE6',
  accentSoft: '#A5A3FF',
  success: '#34C77B',
  warning: '#FFB23F',
  danger: '#FF5C7A',
};

export const darkPalette: Palette = {
  ink: '#F2F1FF',
  inkMuted: '#A9A8C8',
  surface: '#0E0D24',
  card: '#1B1A3A',
  accent: '#8381FF',
  accentSoft: '#4B49B8',
  success: '#3DDC8A',
  warning: '#FFC05C',
  danger: '#FF7891',
};

export const radius = { sm: 10, md: 16, lg: 24, pill: 999 } as const;
export const space = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 } as const;

export const springs = {
  /** Press feedback: fast and tight. */
  snappy: { damping: 18, stiffness: 320, mass: 0.6 },
  /** Character motion: playful overshoot. */
  bouncy: { damping: 9, stiffness: 180, mass: 0.8 },
  /** Mood/colour transitions: slow and soft. */
  gentle: { damping: 20, stiffness: 60, mass: 1 },
} satisfies Record<string, WithSpringConfig>;

export function useTheme() {
  const scheme = useColorScheme();
  const dark = scheme === 'dark';
  return { dark, colors: dark ? darkPalette : palette };
}

export type Theme = ReturnType<typeof useTheme>;
