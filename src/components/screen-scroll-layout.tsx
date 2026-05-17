import {
  forwardRef,
  useCallback,
  useLayoutEffect,
  useRef,
  type ReactNode,
} from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollViewProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { useActiveAppLocale } from '@/features/settings/store/language-preference-store';
import { useTheme } from '@/hooks/use-theme';
import {
  consumePendingLocaleScrollRestoreY,
  TempScreenScrollOffsetContext,
} from '@/shared/dev/temp-locale-scroll-offset';
import {
  TEMP_CYCLE_MAIN_COLOR_ON_HEADER_TITLE_DOUBLE_PRESS,
  TEMP_TOGGLE_LOCALE_ON_HEADER_TITLE_PRESS,
  TEMP_TOGGLE_THEME_ON_HEADER_TITLE_LONG_PRESS,
} from '@/shared/dev/temp-locale-toggle';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useMainColorPaletteId } from '@/features/settings/store/main-color-preference-store';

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
    {
      header,
      children,
      style,
      contentContainerStyle,
      rootStyle,
      onScroll,
      onContentSizeChange,
      ...scrollProps
    },
    ref
  ) {
    const theme = useTheme();
    const locale = useActiveAppLocale();
    const colorScheme = useColorScheme();
    const paletteId = useMainColorPaletteId();
    const preserveScrollOnHeaderQaChange =
      TEMP_TOGGLE_LOCALE_ON_HEADER_TITLE_PRESS ||
      TEMP_CYCLE_MAIN_COLOR_ON_HEADER_TITLE_DOUBLE_PRESS ||
      TEMP_TOGGLE_THEME_ON_HEADER_TITLE_LONG_PRESS;
    const scrollOffsetYRef = useRef(0);
    const scrollRestorePendingRef = useRef(false);
    const internalScrollRef = useRef<ScrollView>(null);

    const assignScrollRef = useCallback(
      (node: ScrollView | null) => {
        internalScrollRef.current = node;
        if (typeof ref === 'function') {
          ref(node);
          return;
        }
        if (ref) {
          ref.current = node;
        }
      },
      [ref]
    );

    const restoreScrollPosition = useCallback((targetY?: number) => {
      const y = targetY ?? scrollOffsetYRef.current;
      scrollOffsetYRef.current = y;
      internalScrollRef.current?.scrollTo({ y, animated: false });
    }, []);

    useLayoutEffect(() => {
      if (!preserveScrollOnHeaderQaChange) {
        return;
      }
      const savedY = consumePendingLocaleScrollRestoreY() ?? scrollOffsetYRef.current;
      scrollRestorePendingRef.current = true;
      restoreScrollPosition(savedY);
      const frameId = requestAnimationFrame(() => {
        restoreScrollPosition(savedY);
        requestAnimationFrame(() => restoreScrollPosition(savedY));
      });
      return () => cancelAnimationFrame(frameId);
    }, [locale, colorScheme, paletteId, preserveScrollOnHeaderQaChange, restoreScrollPosition]);

    const handleScroll = useCallback(
      (event: NativeSyntheticEvent<NativeScrollEvent>) => {
        if (!scrollRestorePendingRef.current) {
          scrollOffsetYRef.current = event.nativeEvent.contentOffset.y;
        }
        onScroll?.(event);
      },
      [onScroll]
    );

    const handleContentSizeChange = useCallback(
      (width: number, height: number) => {
        if (scrollRestorePendingRef.current) {
          restoreScrollPosition();
          scrollRestorePendingRef.current = false;
        }
        onContentSizeChange?.(width, height);
      },
      [onContentSizeChange, restoreScrollPosition]
    );

    return (
      <TempScreenScrollOffsetContext.Provider value={scrollOffsetYRef}>
        <View style={[styles.root, rootStyle]}>
          {header}
          <ScrollView
          ref={assignScrollRef}
          style={[styles.scroll, { backgroundColor: theme.background }, style]}
          contentContainerStyle={[styles.scrollContent, contentContainerStyle]}
          scrollEventThrottle={
            scrollProps.scrollEventThrottle ?? (preserveScrollOnHeaderQaChange ? 16 : undefined)
          }
          onScroll={preserveScrollOnHeaderQaChange ? handleScroll : onScroll}
          onContentSizeChange={
            preserveScrollOnHeaderQaChange ? handleContentSizeChange : onContentSizeChange
          }
          {...scrollProps}>
            {children}
          </ScrollView>
        </View>
      </TempScreenScrollOffsetContext.Provider>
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
