/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#000000',
    background: '#FFFFFF',
    backgroundElement: '#EBECF1',
    backgroundSelected: '#DBDDE4',
    textSecondary: '#60646C',
  },
  dark: {
    text: '#ffffff',
    background: '#202226',
    backgroundElement: '#000000',
    backgroundSelected: '#2E3135',
    textSecondary: '#B0B4BA',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const UIColors = {
  brand: {
    primary: '#FF6600',
    primaryPressed: '#E55C00',
    headerBorder: '#CC4A00',
    secondary: '#FFE8D6',
    secondaryDark: '#FFD2AE',
  },
  neutral: {
    white: '#FFFFFF',
    black: '#000000',
  },
  input: {
    placeholder: '#A0A6AE',
    borderLight: '#B8BDC6',
    borderDark: '#5B616B',
    borderDarkSubtle: '#444444',
  },
  text: {
    linkPrimary: '#3C87F7',
  },
  shadow: {
    light: '#1A1A1A',
    dark: '#B0B4BA',
  },
  feedback: {
    success: '#1F7A1F',
    successBg: '#CFF5D8',
    error: '#C83434',
    errorBg: '#FCE8E8',
  },
  danger: {
    soft: '#C13E3E',
    softPressed: '#A73737',
  },
  button: {
    dark: '#000000',
    darkPressed: '#1A1A1A',
    darkPressedStrong: '#23262A',
  },
  state: {
    disabledDark: '#2E333A',
    disabledLight: '#DADDE3',
  },
  splash: {
    gradientStart: '#3C9FFE',
    gradientEnd: '#0274DF',
    background: '#208AEF',
  },
  icon: {
    inactiveOnOrangeBar: '#D65500',
    inactiveOnRecentLightBar: '#505760',
    inactiveOnRecentDarkBar: '#363B42',
  },
  noteCards: {
    matching: {
      band: '#FF6600',
      background: '#FFE8D6',
      backgroundPressed: '#FFD8B8',
      labelText: '#000000',
      valueText: '#000000',
      artistText: '#FFFFFF',
      /** Same as `Colors.light.textSecondary` — matching cards stay on a light surface in both app themes. */
      captionText: '#60646C',
    },
    recent: {
      light: {
        band: '#000000',
        background: '#EBECF1',
        backgroundPressed: '#DBDDE4',
        labelText: '#000000',
        valueText: '#000000',
        artistText: '#FFFFFF',
      },
      dark: {
        band: '#5B616B',
        background: '#000000',
        backgroundPressed: '#1A1A1A',
        labelText: '#FFFFFF',
        valueText: '#FFFFFF',
        artistText: '#FFFFFF',
      },
    },
  },
} as const;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

/** Approximate tab bar content height (icons + labels) for scroll padding; keep in sync with `app-tabs` layout. */
export const BottomTabInset = Platform.select({ ios: 43, android: 47 }) ?? 0;
export const MaxContentWidth = 800;
