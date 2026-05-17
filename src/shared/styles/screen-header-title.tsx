import { type ComponentProps, useContext, useRef } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import {
  MAIN_COLOR_PALETTE_CYCLE_ORDER,
  type MainColorPaletteId,
} from '@/constants/main-color-palettes';

import { ThemedText } from '@/components/themed-text';
import {
  setLanguagePreferenceMode,
  useActiveAppLocale,
} from '@/features/settings/store/language-preference-store';
import {
  setMainColorPaletteId,
  useMainColorPaletteId,
} from '@/features/settings/store/main-color-preference-store';
import { setThemePreferenceMode } from '@/features/settings/store/theme-preference-store';
import {
  setPendingLocaleScrollRestoreY,
  TempScreenScrollOffsetContext,
} from '@/shared/dev/temp-locale-scroll-offset';
import {
  TEMP_CYCLE_MAIN_COLOR_ON_HEADER_TITLE_DOUBLE_PRESS,
  TEMP_HEADER_TITLE_DOUBLE_PRESS_DELAY_MS,
  TEMP_TOGGLE_LOCALE_ON_HEADER_TITLE_PRESS,
  TEMP_TOGGLE_THEME_ON_HEADER_TITLE_LONG_PRESS,
} from '@/shared/dev/temp-locale-toggle';
import { useColorScheme } from '@/hooks/use-color-scheme';

import { screenHeaderBarStyles } from '@/shared/styles/screen-header-bar';

type ScreenHeaderTitleProps = ComponentProps<typeof ThemedText>;

/** Single-line title; long labels (e.g. Edit Note) shrink instead of growing the bar. */
export function ScreenHeaderTitle({
  style,
  pointerEvents: pointerEventsProp,
  ...rest
}: ScreenHeaderTitleProps) {
  const locale = useActiveAppLocale();
  const colorScheme = useColorScheme();
  const paletteId = useMainColorPaletteId();
  const scrollOffsetRef = useContext(TempScreenScrollOffsetContext);
  const lastTapAtRef = useRef(0);
  const singleTapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const titleStyle = [screenHeaderBarStyles.title, style];
  const hasLocaleToggle = TEMP_TOGGLE_LOCALE_ON_HEADER_TITLE_PRESS;
  const hasColorCycle = TEMP_CYCLE_MAIN_COLOR_ON_HEADER_TITLE_DOUBLE_PRESS;
  const hasThemeToggle = TEMP_TOGGLE_THEME_ON_HEADER_TITLE_LONG_PRESS;
  const hasQaShortcuts = hasLocaleToggle || hasColorCycle || hasThemeToggle;

  function rememberScrollOffset() {
    if (scrollOffsetRef) {
      setPendingLocaleScrollRestoreY(scrollOffsetRef.current);
    }
  }

  function cycleMainColorPalette() {
    const currentIndex = MAIN_COLOR_PALETTE_CYCLE_ORDER.indexOf(paletteId);
    const safeIndex = currentIndex >= 0 ? currentIndex : 0;
    const nextId: MainColorPaletteId =
      MAIN_COLOR_PALETTE_CYCLE_ORDER[(safeIndex + 1) % MAIN_COLOR_PALETTE_CYCLE_ORDER.length] ??
      MAIN_COLOR_PALETTE_CYCLE_ORDER[0];
    setMainColorPaletteId(nextId);
  }

  function handleTitlePress() {
    const now = Date.now();
    const sinceLastTap = now - lastTapAtRef.current;
    lastTapAtRef.current = now;

    if (hasColorCycle && sinceLastTap < TEMP_HEADER_TITLE_DOUBLE_PRESS_DELAY_MS) {
      if (singleTapTimerRef.current) {
        clearTimeout(singleTapTimerRef.current);
        singleTapTimerRef.current = null;
      }
      rememberScrollOffset();
      cycleMainColorPalette();
      return;
    }

    if (!hasLocaleToggle) {
      return;
    }

    if (singleTapTimerRef.current) {
      clearTimeout(singleTapTimerRef.current);
    }
    singleTapTimerRef.current = setTimeout(() => {
      singleTapTimerRef.current = null;
      rememberScrollOffset();
      setLanguagePreferenceMode(locale === 'fr' ? 'en' : 'fr');
    }, TEMP_HEADER_TITLE_DOUBLE_PRESS_DELAY_MS);
  }

  if (!hasQaShortcuts) {
    return (
      <ThemedText
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.75}
        style={titleStyle}
        pointerEvents={pointerEventsProp}
        {...rest}
      />
    );
  }

  return (
    <Pressable
      onPress={hasLocaleToggle || hasColorCycle ? handleTitlePress : undefined}
      onLongPress={
        hasThemeToggle
          ? () => {
              if (singleTapTimerRef.current) {
                clearTimeout(singleTapTimerRef.current);
                singleTapTimerRef.current = null;
              }
              rememberScrollOffset();
              setThemePreferenceMode(colorScheme === 'dark' ? 'light' : 'dark');
            }
          : undefined
      }
      delayLongPress={400}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={`QA header: tap language (${locale}), double-tap main color (${paletteId}), long-press theme (${colorScheme})`}
      style={[styles.tempLocaleTogglePressable, style]}>
      <ThemedText
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.75}
        style={titleStyle}
        pointerEvents="none"
        {...rest}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tempLocaleTogglePressable: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});
