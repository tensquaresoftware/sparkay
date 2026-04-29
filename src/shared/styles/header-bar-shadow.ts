import type { ViewStyle } from 'react-native';

import { UIColors } from '@/constants/theme';

export function getHeaderBarShadowStyle(isDark: boolean): ViewStyle {
  return {
    borderBottomWidth: 1,
    borderBottomColor: UIColors.brand.headerBorder,
    shadowColor: UIColors.brand.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: isDark ? 0.32 : 0.23,
    shadowRadius: isDark ? 10 : 8,
    elevation: 8,
  };
}
