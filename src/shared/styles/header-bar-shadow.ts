import type { ViewStyle } from 'react-native';

import { UIColors } from '@/constants/theme';

type HeaderBarShadowPalette = {
  borderBottomColor: string;
  shadowColor: string;
};

export function getHeaderBarShadowStyle(
  isDark: boolean,
  palette: HeaderBarShadowPalette = {
    borderBottomColor: UIColors.brand.headerBorder,
    shadowColor: UIColors.brand.primary,
  }
): ViewStyle {
  return {
    borderBottomWidth: 1,
    borderBottomColor: palette.borderBottomColor,
    shadowColor: palette.shadowColor,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: isDark ? 0.32 : 0.23,
    shadowRadius: isDark ? 10 : 8,
    elevation: 8,
  };
}
