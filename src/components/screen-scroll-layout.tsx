import { forwardRef, type ReactNode } from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  type ScrollViewProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { useTheme } from '@/hooks/use-theme';

export type ScreenScrollLayoutProps = Omit<ScrollViewProps, 'children'> & {
  header: ReactNode;
  children: ReactNode;
  rootStyle?: StyleProp<ViewStyle>;
};

/**
 * Pinned screen header + scrollable body. Avoids `stickyHeaderIndices`, which lets the header
 * move on top overscroll and exposes a gap above the bar.
 */
export const ScreenScrollLayout = forwardRef<ScrollView, ScreenScrollLayoutProps>(
  function ScreenScrollLayout(
    { header, children, style, contentContainerStyle, rootStyle, ...scrollProps },
    ref
  ) {
    const theme = useTheme();

    return (
      <View style={[styles.root, rootStyle]}>
        {header}
        <ScrollView
          ref={ref}
          style={[styles.scroll, { backgroundColor: theme.background }, style]}
          contentContainerStyle={[styles.scrollContent, contentContainerStyle]}
          {...scrollProps}>
          {children}
        </ScrollView>
      </View>
    );
  }
);

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
});
