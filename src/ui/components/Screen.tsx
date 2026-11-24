import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { space, useTheme } from '@/ui/theme';

type Props = {
  children: ReactNode;
  /** Pinned under the scroll content, above the home indicator. */
  footer?: ReactNode;
  /** Screens without a native header need the top inset themselves. */
  padTop?: boolean;
  /** Extra bottom space for screens under the floating tab bar. */
  tabBar?: boolean;
};

const TAB_BAR_SPACE = 88;

export function Screen({ children, footer, padTop, tabBar }: Props) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.root, { backgroundColor: colors.surface }]}>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.content,
          padTop && { paddingTop: insets.top + space.lg },
          !footer && { paddingBottom: insets.bottom + space.xl + (tabBar ? TAB_BAR_SPACE : 0) },
        ]}
      >
        {children}
      </ScrollView>
      {footer ? (
        <View
          style={[
            styles.footer,
            { paddingBottom: insets.bottom + space.md + (tabBar ? TAB_BAR_SPACE : 0) },
          ]}
        >
          {footer}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { padding: space.md, gap: space.md },
  footer: { paddingHorizontal: space.md, paddingTop: space.sm, gap: space.sm },
});
