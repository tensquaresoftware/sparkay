/**
 * App color tokens. Neutrals (`Colors`, grays, surfaces) are fixed across main-color choices.
 * Accent tokens come from `main-color-palettes.ts` — prefer `useMainColor()` in UI code (V1.39+).
 */

import '@/global.css';

import { Platform } from 'react-native';

import {
  buildMatchingNoteCardColors,
  DEFAULT_MAIN_COLOR_PALETTE,
} from '@/constants/main-color-palettes';

export {
  DEFAULT_MAIN_COLOR_PALETTE,
  MAIN_COLOR_PALETTES,
  ORANGE_MAIN_COLOR_PALETTE,
  type MainColorPalette,
  type MainColorPaletteId,
} from '@/constants/main-color-palettes';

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
    background: '#1C1E22',
    backgroundElement: '#000000',
    backgroundSelected: '#2E3135',
    textSecondary: '#B0B4BA',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

const defaultMain = DEFAULT_MAIN_COLOR_PALETTE;

export const UIColors = {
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
  surface: {
    tableBorderLight: '#D8DDE5',
    tableRowStripeLight: '#F1F3F6',
  },
  text: {
    linkPrimary: '#3C87F7',
  },
  shadow: {
    light: '#1A1A1A',
    dark: '#B0B4BA',
  },
  /** Fixed red palette for errors, alerts, and destructive actions (never follows main color). */
  feedback: {
    error: '#CC0000',
    errorPressed: '#A30000',
    errorBg: '#FFE5E5',
  },
  button: {
    dark: '#000000',
    darkPressed: '#1A1A1A',
    darkPressedStrong: '#23262A',
  },
  state: {
    disabledDark: '#2E333A',
    disabledLight: '#DADDE3',
    /**
     * Filled controls that keep a white label (e.g. Search “Save current”). Tuned between `input.borderDark`
     * and lighter neutrals — no single existing token matches; slightly lighter than borderDark for a softer inactive read.
     */
    disabledPrimaryBackgroundDark: '#6E788A',
    disabledPrimaryBackgroundLight: '#8A939F',
    /**
     * Disabled filled pills (Capture Save/Reset, Search Recent Queries): slightly lighter than `Colors.dark.backgroundSelected` / `textSecondary` so inactive chrome reads clearer on dark canvas.
     */
    inactiveFilledCapsuleBackgroundDark: '#3E434A',
    inactiveFilledCapsuleLabelDark: '#C6CBD3',
    /**
     * Inactive label on dark gray filled capsules (e.g. Settings random off).
     * Between `inactiveFilledCapsuleLabelDark` and `textSecondary` — pending broader color refactor.
     */
    inactiveCapsuleLabelOnGrayFillLight: '#9CA3AD',
    inactiveCapsuleLabelOnGrayFillDark: '#B5BAC1',
  },
  splash: {
    gradientStart: '#3C9FFE',
    gradientEnd: '#0274DF',
    background: '#208AEF',
  },
  icon: {
    inactiveOnMainColorBar: defaultMain.mainColorSubdued,
    inactiveOnRecentLightBar: '#505760',
    inactiveOnRecentDarkBar: '#363B42',
  },
  noteCards: {
    matching: buildMatchingNoteCardColors(defaultMain),
    recent: {
      light: {
        band: Colors.light.text,
        bandTitle: '#40454D',
        bandArtist: Colors.light.text,
        background: Colors.light.backgroundElement,
        backgroundPressed: Colors.light.backgroundSelected,
        labelText: Colors.light.text,
        valueText: Colors.light.text,
        artistText: '#FFFFFF',
      },
      dark: {
        band: '#5B616B',
        bandTitle: '#6E737C',
        bandArtist: '#5B616B',
        background: Colors.dark.backgroundElement,
        backgroundPressed: '#1A1A1A',
        labelText: Colors.dark.text,
        valueText: Colors.dark.text,
        artistText: '#FFFFFF',
      },
    },
  },
} as const;

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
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

export const BottomTabInset = Platform.select({ ios: 43, android: 47 }) ?? 0;
export const MaxContentWidth = 800;
