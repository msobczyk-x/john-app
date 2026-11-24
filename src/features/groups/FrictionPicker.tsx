import { StyleSheet, View } from 'react-native';

import { FRICTION_MODES, type FrictionMode } from '@/domain/groups/types';
import { AppText, PressableScale } from '@/ui/components';
import { fieldStyle, space, useTheme } from '@/ui/theme';

export function FrictionPicker({
  value,
  onChange,
}: {
  value: FrictionMode;
  onChange: (mode: FrictionMode) => void;
}) {
  const { colors } = useTheme();
  return (
    <View style={styles.list} accessibilityRole="radiogroup">
      {FRICTION_MODES.map(({ mode, title, blurb }) => {
        const active = mode === value;
        return (
          <PressableScale
            key={mode}
            accessibilityRole="radio"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(mode)}
            pressedScale={0.98}
            style={[styles.option, fieldStyle(colors, active)]}
          >
            <AppText variant="heading">{title}</AppText>
            <AppText variant="caption" tone={active ? 'secondary' : 'muted'}>
              {blurb}
            </AppText>
          </PressableScale>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: space.sm },
  option: { padding: space.md, gap: 2 },
});
