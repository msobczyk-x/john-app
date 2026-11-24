import { Text, type TextProps } from 'react-native';

import { useTheme } from '@/ui/theme';

const variants = {
  display: { fontSize: 34, lineHeight: 40, fontWeight: '500', fontVariant: ['tabular-nums'] },
  title: { fontSize: 24, lineHeight: 30, fontWeight: '500', fontVariant: ['tabular-nums'] },
  heading: { fontSize: 17, lineHeight: 22, fontWeight: '500' },
  body: { fontSize: 16, lineHeight: 22, fontWeight: '400' },
  label: { fontSize: 13, lineHeight: 18, fontWeight: '500' },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '400' },
} as const;

type Props = TextProps & {
  variant?: keyof typeof variants;
  /** `light` / `lightMuted` are for fixed dark surfaces (the reflection story). */
  tone?:
    'default' | 'secondary' | 'muted' | 'accent' | 'inverse' | 'danger' | 'light' | 'lightMuted';
  align?: 'left' | 'center' | 'right';
};

export function AppText({ variant = 'body', tone = 'default', align, style, ...rest }: Props) {
  const { colors } = useTheme();
  const color = {
    default: colors.ink,
    secondary: colors.inkSecondary,
    muted: colors.inkMuted,
    accent: colors.accent,
    inverse: colors.accentInk,
    danger: colors.danger,
    light: '#EFE9DE',
    lightMuted: '#AAA398',
  }[tone];
  return <Text {...rest} style={[variants[variant], { color, textAlign: align }, style]} />;
}
