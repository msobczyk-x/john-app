import { type ReactNode, useRef } from 'react';
import { ScrollView, type ScrollViewInstance, StyleSheet, View } from 'react-native';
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
  /**
   * Full-width content at the very top, drawn behind the status bar with no
   * side padding. It should cover the top inset itself.
   */
  hero?: ReactNode;
  /** Content pinned above the scroll area (it does not scroll). It covers the top inset itself. */
  header?: ReactNode;
  /** Keep the newest content in view: scroll to the end whenever the content grows. */
  followEnd?: boolean;
};

const TAB_BAR_SPACE = 88;

export function Screen({ children, footer, padTop, tabBar, hero, header, followEnd }: Props) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const scroll = useRef<ScrollViewInstance>(null);
  return (
    <View style={[styles.root, { backgroundColor: colors.surface }]}>
      {header}
      <ScrollView
        ref={scroll}
        onContentSizeChange={followEnd ? () => scroll.current?.scrollToEnd() : undefined}
        contentInsetAdjustmentBehavior={hero || padTop || header ? 'never' : 'automatic'}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          !hero && styles.content,
          padTop && !hero && !header && { paddingTop: insets.top + space.md },
          !footer && { paddingBottom: insets.bottom + space.xl + (tabBar ? TAB_BAR_SPACE : 0) },
        ]}
      >
        {hero ? (
          <>
            {hero}
            <View style={styles.content}>{children}</View>
          </>
        ) : (
          children
        )}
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
