/**
 * Derives main-color palette tokens from a single accent hex.
 * Ratios calibrated against the default orange accent (see `MAIN_COLOR_PRIMARY_HEX.orange`).
 */

import type { MainColorPalette, MainColorPaletteId } from '@/constants/main-color-palettes';

const WHITE = { r: 255, g: 255, b: 255 } as const;

/** Mix / darken weights tuned for header surfaces and inactive icons on saturated bars. */
const DERIVE = {
  pressedDarken: 0.1,
  borderDarken: 0.2,
  /** Inactive icons on `mainColor` bars (thin glyphs) — higher than legacy 0.16 for contrast vs bar fill. */
  subduedDarken: 0.3,
  surfaceWhiteMix: 0.86,
  surfaceDarkWhiteMix: 0.74,
  surfacePressedWhiteMix: 0.8,
} as const;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function normalizeMainColorHex(hex: string): string {
  const trimmed = hex.trim();
  const match = /^#?([0-9A-Fa-f]{6})$/.exec(trimmed);
  if (!match) {
    throw new Error(`Invalid main color hex: ${hex}`);
  }
  return `#${match[1].toUpperCase()}`;
}

function hexToRgb(hex: string) {
  const value = parseInt(hex.slice(1), 16);
  return {
    r: (value >> 16) & 255,
    g: (value >> 8) & 255,
    b: value & 255,
  };
}

function rgbToHex(r: number, g: number, b: number) {
  const channel = (c: number) => clamp(Math.round(c), 0, 255).toString(16).padStart(2, '0');
  return `#${channel(r)}${channel(g)}${channel(b)}`.toUpperCase();
}

function mixRgb(
  base: { r: number; g: number; b: number },
  target: { r: number; g: number; b: number },
  targetWeight: number
) {
  const weight = clamp(targetWeight, 0, 1);
  return {
    r: base.r * (1 - weight) + target.r * weight,
    g: base.g * (1 - weight) + target.g * weight,
    b: base.b * (1 - weight) + target.b * weight,
  };
}

function darken(rgb: { r: number; g: number; b: number }, amount: number) {
  return mixRgb(rgb, { r: 0, g: 0, b: 0 }, amount);
}

export function buildPaletteFromMainColor(id: MainColorPaletteId, mainColorHex: string): MainColorPalette {
  const mainColor = normalizeMainColorHex(mainColorHex);
  const base = hexToRgb(mainColor);
  const pressed = darken(base, DERIVE.pressedDarken);
  const border = darken(base, DERIVE.borderDarken);
  const subdued = darken(base, DERIVE.subduedDarken);
  const surface = mixRgb(base, WHITE, DERIVE.surfaceWhiteMix);
  const surfaceDark = mixRgb(base, WHITE, DERIVE.surfaceDarkWhiteMix);
  const surfacePressed = mixRgb(base, WHITE, DERIVE.surfacePressedWhiteMix);

  return {
    id,
    mainColor,
    mainColorPressed: rgbToHex(pressed.r, pressed.g, pressed.b),
    mainColorBorder: rgbToHex(border.r, border.g, border.b),
    mainColorSurface: rgbToHex(surface.r, surface.g, surface.b),
    mainColorSurfaceDark: rgbToHex(surfaceDark.r, surfaceDark.g, surfaceDark.b),
    mainColorSurfacePressed: rgbToHex(surfacePressed.r, surfacePressed.g, surfacePressed.b),
    mainColorSubdued: rgbToHex(subdued.r, subdued.g, subdued.b),
  };
}
