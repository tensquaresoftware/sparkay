import { useMemo } from 'react';

import type { MainColorPalette } from '@/constants/main-color-palettes';
import { useMainColor } from '@/hooks/use-main-color';

/** Dynamic color styles that follow the selected main-color palette (Settings). */
export function createMainColorStyleSheet(palette: MainColorPalette) {
  return {
    headerBar: { backgroundColor: palette.mainColor },
    primaryFill: { backgroundColor: palette.mainColor },
    primaryFillPressed: { backgroundColor: palette.mainColorPressed },
    primaryBorder: { borderColor: palette.mainColor },
    primaryText: { color: palette.mainColor },
    surfaceFill: { backgroundColor: palette.mainColorSurface },
    surfaceFillDark: { backgroundColor: palette.mainColorSurfaceDark },
    surfaceBorder: { borderColor: palette.mainColor },
    radioInner: { backgroundColor: palette.mainColor },
    subduedFill: { backgroundColor: palette.mainColorSubdued },
  } as const;
}

export function useMainColorStyles() {
  const palette = useMainColor();
  return useMemo(() => createMainColorStyleSheet(palette), [palette]);
}
