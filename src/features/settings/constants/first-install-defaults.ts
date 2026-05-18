import { DEFAULT_MAIN_COLOR_PALETTE_ID } from '@/constants/main-color-palettes';

/**
 * Settings values used when preference files are missing or unreadable (fresh install).
 * Persisted JSON is written only after the user changes a setting.
 */
export const FIRST_INSTALL_SETTINGS = {
  languageMode: 'system' as const,
  themeMode: 'system' as const,
  mainColorPaletteId: DEFAULT_MAIN_COLOR_PALETTE_ID,
  mainColorRandomMode: 'off' as const,
  randomPlusIntervalMinutes: 60 as const,
} as const;
