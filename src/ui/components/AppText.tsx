import { Text, type TextProps } from 'react-native';

import { useTheme } from '@/ui/theme';

const variants = {
  display: { fontSize: 34, fontWeight: '800', letterSpacing: -0.6 },
  title: { fontSize: 24, fontWeight: '700', letterSpacing: -0.3 },
  heading: { fontSize: 17, fontWeight: '600' },
  body: { fontSize: 16, fontWeight: '400', lineHeight: 22 },
  caption: { fontSize: 13, fontWeight: '500' },
} as const;

type Props = TextProps & {
  variant?: keyof typeof variants;
  tone?: 'default' | 'muted' | 'accent' | 'inverse' | 'danger';
  align?: 'left' | 'center';
};

export function AppText({ variant = 'body', tone = 'default', align, style, ...rest }: Props) {
  const { colors } = useTheme();
  const color = {
    default: colors.ink,
    muted: colors.inkMuted,
    accent: colors.accent,
    inverse: '#FFFFFF',
    danger: colors.danger,
  }[tone];
  return <Text {...rest} style={[variants[variant], { color, textAlign: align }, style]} />;
}
