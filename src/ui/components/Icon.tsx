import { SymbolView } from 'expo-symbols';
import type { StyleProp, ViewStyle } from 'react-native';

import type { IconName } from '@/ui/icons';
import { useTheme } from '@/ui/theme';

type Props = {
  name: IconName;
  size?: number;
  color?: string;
  style?: StyleProp<ViewStyle>;
  /** Only icons that carry meaning on their own get a label; the rest stay hidden from screen readers. */
  accessibilityLabel?: string;
};

/** One line-icon set app-wide: SF Symbols on iOS, Material Symbols on Android. */
export function Icon({ name, size = 18, color, style, accessibilityLabel }: Props) {
  const { colors } = useTheme();
  const a11y = accessibilityLabel
    ? { accessible: true, accessibilityRole: 'image' as const, accessibilityLabel }
    : {
        accessible: false,
        accessibilityElementsHidden: true,
        importantForAccessibility: 'no-hide-descendants' as const,
      };
  return (
    <SymbolView
      name={name}
      size={size}
      tintColor={color ?? colors.inkMuted}
      style={style}
      {...a11y}
    />
  );
}
