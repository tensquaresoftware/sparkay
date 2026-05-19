/**
 * Main color palettes — personalizable accent (V1.39). Neutrals stay in `theme.ts` (`Colors`, grays).
 */

import { buildPaletteFromMainColor, mixMainColorTowardWhite } from '@/constants/main-color-derive';

export type MainColorPaletteId =
  | 'orange'
  | 'blue'
  | 'green'
  | 'greenDark'
  | 'turquoise'
  | 'blueMedium'
  | 'blueDark'
  | 'mauve'
  | 'violet'
  | 'magenta'
  | 'brown'
  | 'yellow';

export type MainColorPalette = {
  id: MainColorPaletteId;
  /** Primary accent: headers, CTAs, active tab, matching card band */
  mainColor: string;
  mainColorPressed: string;
  mainColorBorder: string;
  /**
   * Step below solid `mainColor` for nested stripes: lower HSL lightness, with saturation eased so it stays on-brand
   * perceptually (avoids “hotter” hues when only darkening L).
   */
  mainColorAccentMid: string;
  /** Border for regions filled with `mainColorAccentMid`. */
  mainColorAccentMidBorder: string;
  /** Light tinted surfaces (Capture blocks, matching card background) */
  mainColorSurface: string;
  mainColorSurfaceDark: string;
  mainColorSurfacePressed: string;
  /** Inactive icons on a main-color header bar */
  mainColorSubdued: string;
};

/** User-facing accent hex per palette (derivatives via `buildPaletteFromMainColor`). */
export const MAIN_COLOR_PRIMARY_HEX: Record<MainColorPaletteId, string> = {
  orange: '#FF6633',
  blue: '#3399CC',
  green: '#009933',
  greenDark: '#006633',
  turquoise: '#01BB8B',
  blueMedium: '#3366FF',
  blueDark: '#2626BE',
  mauve: '#9933CC',
  violet: '#6113D7',
  magenta: '#E257E2',
  brown: '#803E1D',
  yellow: '#F5BC03',
};

/** Orange default — same derivation pipeline as other accents. */
export const ORANGE_MAIN_COLOR_PALETTE: MainColorPalette = buildPaletteFromMainColor(
  'orange',
  MAIN_COLOR_PRIMARY_HEX.orange
);

/** Settings grid: four columns, top-to-bottom within each column (12 swatches). */
export const MAIN_COLOR_SETTINGS_SWATCH_COLUMNS: MainColorPaletteId[][] = [
  ['yellow', 'orange', 'brown'],
  ['turquoise', 'green', 'greenDark'],
  ['blue', 'blueMedium', 'blueDark'],
  ['magenta', 'mauve', 'violet'],
];

/** Settings grid order, flattened — used for circular QA cycling on header title double-tap. */
export const MAIN_COLOR_PALETTE_CYCLE_ORDER: MainColorPaletteId[] =
  MAIN_COLOR_SETTINGS_SWATCH_COLUMNS.flat();

/** Picks a random palette from the Settings swatch pool, optionally avoiding `excludeId`. */
export function pickRandomMainColorPaletteId(
  excludeId?: MainColorPaletteId
): MainColorPaletteId {
  const pool =
    excludeId && MAIN_COLOR_PALETTE_CYCLE_ORDER.length > 1
      ? MAIN_COLOR_PALETTE_CYCLE_ORDER.filter((id) => id !== excludeId)
      : MAIN_COLOR_PALETTE_CYCLE_ORDER;
  const index = Math.floor(Math.random() * pool.length);
  return pool[index] ?? MAIN_COLOR_PALETTE_CYCLE_ORDER[0] ?? DEFAULT_MAIN_COLOR_PALETTE_ID;
}

export const MAIN_COLOR_PALETTES: Record<MainColorPaletteId, MainColorPalette> = {
  orange: ORANGE_MAIN_COLOR_PALETTE,
  blue: buildPaletteFromMainColor('blue', MAIN_COLOR_PRIMARY_HEX.blue),
  green: buildPaletteFromMainColor('green', MAIN_COLOR_PRIMARY_HEX.green),
  greenDark: buildPaletteFromMainColor('greenDark', MAIN_COLOR_PRIMARY_HEX.greenDark),
  turquoise: buildPaletteFromMainColor('turquoise', MAIN_COLOR_PRIMARY_HEX.turquoise),
  blueMedium: buildPaletteFromMainColor('blueMedium', MAIN_COLOR_PRIMARY_HEX.blueMedium),
  blueDark: buildPaletteFromMainColor('blueDark', MAIN_COLOR_PRIMARY_HEX.blueDark),
  mauve: buildPaletteFromMainColor('mauve', MAIN_COLOR_PRIMARY_HEX.mauve),
  violet: buildPaletteFromMainColor('violet', MAIN_COLOR_PRIMARY_HEX.violet),
  magenta: buildPaletteFromMainColor('magenta', MAIN_COLOR_PRIMARY_HEX.magenta),
  brown: buildPaletteFromMainColor('brown', MAIN_COLOR_PRIMARY_HEX.brown),
  yellow: buildPaletteFromMainColor('yellow', MAIN_COLOR_PRIMARY_HEX.yellow),
};

export const DEFAULT_MAIN_COLOR_PALETTE = ORANGE_MAIN_COLOR_PALETTE;
export const DEFAULT_MAIN_COLOR_PALETTE_ID: MainColorPaletteId = 'orange';

export function getMainColorPalette(id: MainColorPaletteId): MainColorPalette {
  return MAIN_COLOR_PALETTES[id];
}

export function isMainColorPaletteId(value: string): value is MainColorPaletteId {
  return value in MAIN_COLOR_PALETTES;
}

export type MatchingNoteCardColors = {
  /** Card border; matches the title band stripe. */
  band: string;
  /** Top band row background (track title). */
  bandTitle: string;
  /** Bottom band row background (artist). */
  bandArtist: string;
  background: string;
  backgroundPressed: string;
  labelText: string;
  valueText: string;
  /** Band text on both rows. */
  artistText: string;
  captionText: string;
};

/** Success feedback derived from the active main color (not fixed green). */
export type MainColorFeedbackColors = {
  successSolid: string;
  successMutedBackground: string;
  successMutedBorder: string;
  successMutedText: string;
  successDismiss: string;
};

export function buildMainColorFeedback(palette: MainColorPalette): MainColorFeedbackColors {
  return {
    successSolid: palette.mainColor,
    successMutedBackground: palette.mainColorSurface,
    successMutedBorder: palette.mainColor,
    successMutedText: palette.mainColorPressed,
    successDismiss: palette.mainColor,
  };
}

export function buildMatchingNoteCardColors(palette: MainColorPalette): MatchingNoteCardColors {
  return {
    band: palette.mainColor,
    bandTitle: palette.mainColor,
    bandArtist: mixMainColorTowardWhite(palette.mainColor, 0.26),
    background: palette.mainColorSurface,
    backgroundPressed: palette.mainColorSurfacePressed,
    labelText: '#000000',
    valueText: '#000000',
    artistText: '#FFFFFF',
    /** Same as `Colors.light.textSecondary` */
    captionText: '#60646C',
  };
}

/** English labels for accessibility (no i18n layer yet). */
export const MAIN_COLOR_LABELS: Record<MainColorPaletteId, string> = {
  orange: 'Orange',
  blue: 'Light blue',
  green: 'Medium green',
  greenDark: 'Dark green',
  turquoise: 'Turquoise',
  blueMedium: 'Medium blue',
  blueDark: 'Dark blue',
  mauve: 'Mauve',
  violet: 'Violet',
  magenta: 'Magenta',
  brown: 'Brown',
  yellow: 'Yellow',
};
