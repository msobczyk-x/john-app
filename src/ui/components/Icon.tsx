import { SymbolView } from 'expo-symbols';
import type { StyleProp, ViewStyle } from 'react-native';

import type { IconName } from '@/ui/icons';
import { useTheme } from '@/ui/theme';

type Props = {
  name: IconName;
  size?: number;
  color?: string;
  style?: StyleProp<ViewStyle>;
};

/** One line-icon set app-wide: SF Symbols on iOS, Material Symbols on Android. */
export function Icon({ name, size = 18, color, style }: Props) {
  const { colors } = useTheme();
  return <SymbolView name={name} size={size} tintColor={color ?? colors.inkMuted} style={style} />;
}
