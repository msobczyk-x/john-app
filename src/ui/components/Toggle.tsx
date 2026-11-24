import { Platform, Switch, type SwitchProps } from 'react-native';

import { useTheme } from '@/ui/theme';

/** Native switch in the app palette; Android otherwise paints its thumb in stock Material teal. */
export function Toggle(props: Omit<SwitchProps, 'trackColor' | 'thumbColor'>) {
  const { colors } = useTheme();
  return (
    <Switch
      trackColor={{ false: colors.raised, true: colors.accent }}
      ios_backgroundColor={colors.raised}
      thumbColor={
        Platform.OS === 'android' ? (props.value ? colors.accentInk : colors.inkMuted) : undefined
      }
      {...props}
    />
  );
}
