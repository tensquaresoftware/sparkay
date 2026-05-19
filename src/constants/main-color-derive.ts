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
  /**
   * HSL lightness removed from `mainColor` for `mainColorAccentMid`.
   * Saturation HSL is eased as L drops (`accentMidSaturationGamma`) so the strip stays on the same accent family
   * perceptually — fixing oversaturated / hue-shifted reads (e.g. orange creeping toward red) when only darkening L.
   */
  accentMidDarkenLightnessDelta: 0.1,
  /**
   * After darkening L, scale S by `(lNew/lOld)^gamma`. Gamma &gt; 1 reduces chroma faster than lightness,
   * compensating perceived saturation when nesting strips under the solid accent bar.
   */
  accentMidSaturationGamma: 1.38,
  accentMidBorderDarken: 0.14,
  surfaceWhiteMix: 0.86,
  surfaceDarkWhiteMix: 0.74,
  /** Below `surfaceWhiteMix`; used for matching-card press and nested accent stripes (e.g. musical event timings). */
  surfacePressedWhiteMix: 0.75,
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

/** HSL in [0,1]³ from sRGB channels in 0–255. */
function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = ((gn - bn) / d + (gn < bn ? 6 : 0)) / 6;
        break;
      case gn:
        h = ((bn - rn) / d + 2) / 6;
        break;
      default:
        h = ((rn - gn) / d + 4) / 6;
        break;
    }
  }

  return { h, s, l };
}

/** sRGB channels 0–255 from HSL in [0,1]³. */
function hslToRgb(h: number, s: number, l: number): { r: number; g: number; b: number } {
  if (s === 0) {
    const v = l * 255;
    return { r: v, g: v, b: v };
  }

  const hue2rgb = (p: number, q: number, t: number) => {
    let tt = t;
    if (tt < 0) {
      tt += 1;
    }
    if (tt > 1) {
      tt -= 1;
    }
    if (tt < 1 / 6) {
      return p + (q - p) * 6 * tt;
    }
    if (tt < 1 / 2) {
      return q;
    }
    if (tt < 2 / 3) {
      return p + (q - p) * (2 / 3 - tt) * 6;
    }
    return p;
  };

  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const rn = hue2rgb(p, q, h + 1 / 3);
  const gn = hue2rgb(p, q, h);
  const bn = hue2rgb(p, q, h - 1 / 3);

  return {
    r: rn * 255,
    g: gn * 255,
    b: bn * 255,
  };
}

function deriveAccentMidBand(base: { r: number; g: number; b: number }): { r: number; g: number; b: number } {
  const hsl = rgbToHsl(base.r, base.g, base.b);
  const l2 = clamp(hsl.l - DERIVE.accentMidDarkenLightnessDelta, 0, 1);
  const lOld = Math.max(hsl.l, 1e-4);
  const lightnessRatio = clamp(l2 / lOld, 0, 1);
  const satScale = Math.pow(lightnessRatio, DERIVE.accentMidSaturationGamma);
  const s2 = clamp(hsl.s * satScale, 0, 1);
  return hslToRgb(hsl.h, s2, l2);
}

/** Lightens an accent for secondary text on a saturated `mainColor` band. */
export function mixMainColorTowardWhite(hex: string, whiteWeight: number): string {
  const base = hexToRgb(normalizeMainColorHex(hex));
  const mixed = mixRgb(base, WHITE, whiteWeight);
  return rgbToHex(mixed.r, mixed.g, mixed.b);
}

export function buildPaletteFromMainColor(id: MainColorPaletteId, mainColorHex: string): MainColorPalette {
  const mainColor = normalizeMainColorHex(mainColorHex);
  const base = hexToRgb(mainColor);
  const pressed = darken(base, DERIVE.pressedDarken);
  const border = darken(base, DERIVE.borderDarken);
  const subdued = darken(base, DERIVE.subduedDarken);
  const accentMid = deriveAccentMidBand(base);
  const accentMidBorder = darken(accentMid, DERIVE.accentMidBorderDarken);
  const surface = mixRgb(base, WHITE, DERIVE.surfaceWhiteMix);
  const surfaceDark = mixRgb(base, WHITE, DERIVE.surfaceDarkWhiteMix);
  const surfacePressed = mixRgb(base, WHITE, DERIVE.surfacePressedWhiteMix);

  return {
    id,
    mainColor,
    mainColorPressed: rgbToHex(pressed.r, pressed.g, pressed.b),
    mainColorBorder: rgbToHex(border.r, border.g, border.b),
    mainColorAccentMid: rgbToHex(accentMid.r, accentMid.g, accentMid.b),
    mainColorAccentMidBorder: rgbToHex(accentMidBorder.r, accentMidBorder.g, accentMidBorder.b),
    mainColorSurface: rgbToHex(surface.r, surface.g, surface.b),
    mainColorSurfaceDark: rgbToHex(surfaceDark.r, surfaceDark.g, surfaceDark.b),
    mainColorSurfacePressed: rgbToHex(surfacePressed.r, surfacePressed.g, surfacePressed.b),
    mainColorSubdued: rgbToHex(subdued.r, subdued.g, subdued.b),
  };
}
