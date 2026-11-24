import { StyleSheet, View } from 'react-native';

import { FRICTION_MODES, type FrictionMode } from '@/domain/groups/types';
import { AppText, PressableScale } from '@/ui/components';
import { radius, space, useTheme } from '@/ui/theme';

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
            style={[
              styles.option,
              {
                backgroundColor: active ? colors.accent : colors.card,
                borderColor: active ? colors.accent : colors.accentSoft,
              },
            ]}
          >
            <AppText variant="heading" tone={active ? 'inverse' : 'default'}>
              {title}
            </AppText>
            <AppText variant="caption" tone={active ? 'inverse' : 'muted'}>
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
  option: { padding: space.md, borderRadius: radius.md, borderWidth: 1.5, gap: 2 },
});
