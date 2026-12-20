import { Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';

import { Colors, Spacing, UIColors } from '@/constants/theme';
import { APP_ROUTES } from '@/shared/constants/app-routes';

const TAB_BAR_BASE_HEIGHT = Platform.OS === 'ios' ? 43 : 47;
const TAB_ITEM_PADDING_VERTICAL = 2;
const TAB_ITEM_PADDING_HORIZONTAL = 0;
const TAB_ICON_MAX_SIZE = 23;

const TAB_ICON_SIZE_BOOST_BY_ROUTE: Partial<Record<string, number>> = {
  [APP_ROUTES.help]: 2,
  [APP_ROUTES.tools]: 2,
};

const ICON_NAME_BY_ROUTE: Partial<Record<string, React.ComponentProps<typeof Ionicons>['name']>> = {
  [APP_ROUTES.home]: 'home',
  [APP_ROUTES.capture]: 'create',
  [APP_ROUTES.search]: 'sparkles',
  [APP_ROUTES.help]: 'help-circle',
  [APP_ROUTES.tools]: 'cog',
};

export function buildAppTabBarStyle(isDark: boolean, insetsBottom: number) {
  return {
    backgroundColor: isDark ? Colors.dark.backgroundElement : UIColors.noteCards.recent.light.background,
    borderTopColor: isDark ? UIColors.input.borderDarkSubtle : UIColors.input.borderLight,
    borderTopWidth: 1,
    height: TAB_BAR_BASE_HEIGHT + insetsBottom,
    paddingTop: Spacing.one,
    paddingBottom: Math.max(insetsBottom, Spacing.two),
    paddingHorizontal: 0,
    shadowColor: isDark ? UIColors.shadow.dark : UIColors.shadow.light,
    shadowOffset: { width: 0, height: isDark ? -3 : -2 },
    shadowOpacity: isDark ? 0.2 : 0.14,
    shadowRadius: isDark ? 6 : 5,
    elevation: Platform.OS === 'android' ? 6 : 0,
  };
}

export function buildAppTabScreenOptions({
  routeName,
  mainColor,
  isDark,
  backgroundColor,
  insetsBottom,
  tabBarLabel,
}: {
  routeName: string;
  mainColor: string;
  isDark: boolean;
  backgroundColor: string;
  insetsBottom: number;
  tabBarLabel: (props: { color: string; children: string }) => React.ReactElement;
}) {
  const iconBoost = TAB_ICON_SIZE_BOOST_BY_ROUTE[routeName] ?? 0;
  return {
    headerShown: false,
    tabBarActiveTintColor: mainColor,
    tabBarInactiveTintColor: isDark ? UIColors.neutral.white : UIColors.neutral.black,
    tabBarIcon: ({ color, size }: { color: string; size: number }) =>
      React.createElement(Ionicons, {
        name: ICON_NAME_BY_ROUTE[routeName] ?? 'ellipse',
        size: Math.min(size, TAB_ICON_MAX_SIZE) + iconBoost,
        color,
      }),
    tabBarIconStyle: { marginBottom: 0 },
    sceneStyle: { backgroundColor },
    tabBarItemStyle: {
      flex: 1,
      minWidth: 0,
      alignSelf: 'stretch' as const,
      justifyContent: 'center' as const,
      alignItems: 'center' as const,
      paddingTop: TAB_ITEM_PADDING_VERTICAL,
      paddingBottom: TAB_ITEM_PADDING_VERTICAL,
      paddingHorizontal: TAB_ITEM_PADDING_HORIZONTAL,
    },
    tabBarStyle: buildAppTabBarStyle(isDark, insetsBottom),
    tabBarAllowFontScaling: false,
    tabBarLabel,
  };
}
