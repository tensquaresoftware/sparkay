import type { ViewStyle } from 'react-native';

import type { MainColorPalette } from '@/constants/main-color-palettes';
import { DEFAULT_MAIN_COLOR_PALETTE } from '@/constants/main-color-palettes';

type MainColorHeaderShadow = Pick<MainColorPalette, 'mainColor' | 'mainColorBorder'>;

/** Debug / danger headers pass explicit shadow colors instead of main color. */
type LegacyHeaderShadowOverride = {
  borderBottomColor: string;
  shadowColor: string;
};

export function getHeaderBarShadowStyle(
  isDark: boolean,
  palette: MainColorHeaderShadow | LegacyHeaderShadowOverride = DEFAULT_MAIN_COLOR_PALETTE
): ViewStyle {
  const borderBottomColor =
    'borderBottomColor' in palette ? palette.borderBottomColor : palette.mainColorBorder;
  const shadowColor = 'shadowColor' in palette ? palette.shadowColor : palette.mainColor;

  return {
    borderBottomWidth: 1,
    borderBottomColor,
    shadowColor,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: isDark ? 0.32 : 0.23,
    shadowRadius: isDark ? 10 : 8,
    elevation: 8,
  };
}
