import { type ComponentProps, useContext, useRef } from 'react';
import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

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
  selectMainColorPaletteId,
  useMainColorPaletteId,
} from '@/features/settings/store/main-color-preference-store';
import { setThemePreferenceMode } from '@/features/settings/store/theme-preference-store';
import { useTranslation } from '@/i18n/use-translation';
import {
  ScreenScrollOffsetContext,
  setPendingScrollRestoreY,
} from '@/shared/context/screen-scroll-offset-context';
import {
  HEADER_TITLE_CYCLE_MAIN_COLOR_ON_DOUBLE_PRESS,
  HEADER_TITLE_DOUBLE_PRESS_DELAY_MS,
  HEADER_TITLE_TOGGLE_LOCALE_ON_LONG_PRESS,
  HEADER_TITLE_TOGGLE_THEME_ON_PRESS,
} from '@/shared/constants/header-title-shortcuts';
import { useColorScheme } from '@/hooks/use-color-scheme';

import { screenHeaderBarStyles } from '@/shared/styles/screen-header-bar';

type ScreenHeaderTitleProps = ComponentProps<typeof ThemedText>;

/** Single-line title; long labels shrink instead of growing the bar. */
export function ScreenHeaderTitle({
  style,
  pointerEvents: pointerEventsProp,
  accessibilityLabel: accessibilityLabelProp,
  accessibilityRole: accessibilityRoleProp,
  accessibilityHint: accessibilityHintProp,
  ...rest
}: ScreenHeaderTitleProps) {
  const { t } = useTranslation();
  const locale = useActiveAppLocale();
  const colorScheme = useColorScheme();
  const paletteId = useMainColorPaletteId();
  const scrollOffsetRef = useContext(ScreenScrollOffsetContext);
  const lastTapAtRef = useRef(0);
  const singleTapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wrapperStyle: StyleProp<ViewStyle> = [styles.headerTitlePressable, style as StyleProp<ViewStyle>];
  const titleStyle = screenHeaderBarStyles.title;
  const hasThemeToggle = HEADER_TITLE_TOGGLE_THEME_ON_PRESS;
  const hasLocaleToggle = HEADER_TITLE_TOGGLE_LOCALE_ON_LONG_PRESS;
  const hasColorCycle = HEADER_TITLE_CYCLE_MAIN_COLOR_ON_DOUBLE_PRESS;
  const hasShortcuts = hasThemeToggle || hasLocaleToggle || hasColorCycle;

  function rememberScrollOffset() {
    if (scrollOffsetRef) {
      setPendingScrollRestoreY(scrollOffsetRef.current);
    }
  }

  function cycleMainColorPalette() {
    const currentIndex = MAIN_COLOR_PALETTE_CYCLE_ORDER.indexOf(paletteId);
    const safeIndex = currentIndex >= 0 ? currentIndex : 0;
    const nextId: MainColorPaletteId =
      MAIN_COLOR_PALETTE_CYCLE_ORDER[(safeIndex + 1) % MAIN_COLOR_PALETTE_CYCLE_ORDER.length] ??
      MAIN_COLOR_PALETTE_CYCLE_ORDER[0];
    selectMainColorPaletteId(nextId);
  }

  function clearSingleTapTimer() {
    if (singleTapTimerRef.current) {
      clearTimeout(singleTapTimerRef.current);
      singleTapTimerRef.current = null;
    }
  }

  function handleTitlePress() {
    const now = Date.now();
    const sinceLastTap = now - lastTapAtRef.current;
    lastTapAtRef.current = now;

    if (hasColorCycle && sinceLastTap < HEADER_TITLE_DOUBLE_PRESS_DELAY_MS) {
      clearSingleTapTimer();
      rememberScrollOffset();
      cycleMainColorPalette();
      return;
    }

    if (!hasThemeToggle) {
      return;
    }

    clearSingleTapTimer();
    singleTapTimerRef.current = setTimeout(() => {
      singleTapTimerRef.current = null;
      rememberScrollOffset();
      setThemePreferenceMode(colorScheme === 'dark' ? 'light' : 'dark');
    }, HEADER_TITLE_DOUBLE_PRESS_DELAY_MS);
  }

  const titleTextProps = {
    numberOfLines: 1 as const,
    ellipsizeMode: 'tail' as const,
    allowFontScaling: false,
    maxFontSizeMultiplier: 1,
    style: titleStyle,
  };

  if (!hasShortcuts) {
    return (
      <ThemedText
        {...titleTextProps}
        pointerEvents={pointerEventsProp}
        accessibilityLabel={accessibilityLabelProp}
        accessibilityRole={accessibilityRoleProp}
        accessibilityHint={accessibilityHintProp}
        {...rest}
      />
    );
  }

  const pressableRole = accessibilityRoleProp === 'header' ? 'header' : 'button';
  const pressableHint =
    accessibilityHintProp ?? t('headerTitleShortcuts.accessibilityHint');

  return (
    <Pressable
      onPress={hasThemeToggle || hasColorCycle ? handleTitlePress : undefined}
      onLongPress={
        hasLocaleToggle
          ? () => {
              clearSingleTapTimer();
              rememberScrollOffset();
              setLanguagePreferenceMode(locale === 'fr' ? 'en' : 'fr');
            }
          : undefined
      }
      delayLongPress={400}
      hitSlop={8}
      accessibilityRole={pressableRole}
      accessibilityLabel={accessibilityLabelProp}
      accessibilityHint={pressableHint}
      style={wrapperStyle}>
      <ThemedText
        {...titleTextProps}
        pointerEvents="none"
        importantForAccessibility="no-hide-descendants"
        accessibilityElementsHidden
        {...rest}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  headerTitlePressable: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});
