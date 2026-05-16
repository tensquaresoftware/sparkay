import { Tabs, useRouter } from 'expo-router';
import React from 'react';
import { Platform } from 'react-native';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { Ionicons } from '@expo/vector-icons';
import { StackActions } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppTabBar } from '@/components/app-tab-bar';
import { Colors, Spacing, UIColors } from '@/constants/theme';
import { useMainColor } from '@/hooks/use-main-color';
import { APP_ROUTES } from '@/shared/constants/app-routes';

/** Pop System stack to hub when leaving the tab from Settings — avoids a one-frame Settings flash on return. */
const SETTINGS_ROUTE = 'settings';

const TAB_BAR_BASE_HEIGHT = Platform.OS === 'ios' ? 43 : 47;

/** help-circle and cog read smaller than home/create/sparkles at the same pt size. */
const TAB_ICON_SIZE_BOOST_BY_ROUTE: Partial<Record<string, number>> = {
  [APP_ROUTES.help]: 3,
  [APP_ROUTES.tools]: 3,
};

export default function AppTabs() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const mainColor = useMainColor();
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'unspecified' ? 'light' : scheme];
  const isDark = scheme === 'dark';
  const iconNameByRoute: Partial<Record<string, React.ComponentProps<typeof Ionicons>['name']>> = {
    [APP_ROUTES.home]: 'home',
    [APP_ROUTES.capture]: 'create',
    [APP_ROUTES.search]: 'sparkles',
    [APP_ROUTES.help]: 'help-circle',
    [APP_ROUTES.tools]: 'cog',
  };

  return (
    <Tabs
      tabBar={(props) => <AppTabBar {...props} />}
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: mainColor.mainColor,
        tabBarInactiveTintColor: isDark ? UIColors.neutral.white : UIColors.neutral.black,
        tabBarIcon: ({ color, size }) => {
          const iconBoost = TAB_ICON_SIZE_BOOST_BY_ROUTE[route.name] ?? 0;
          return (
            <Ionicons
              name={iconNameByRoute[route.name] ?? 'ellipse'}
              size={size + iconBoost}
              color={color}
            />
          );
        },
        sceneStyle: { backgroundColor: colors.background },
        tabBarItemStyle: {
          flex: 1,
          alignSelf: 'stretch',
          justifyContent: 'center',
          alignItems: 'center',
        },
        tabBarStyle: {
          backgroundColor: isDark
            ? Colors.dark.backgroundElement
            : UIColors.noteCards.recent.light.background,
          borderTopColor: isDark ? UIColors.input.borderDarkSubtle : UIColors.input.borderLight,
          borderTopWidth: 1,
          height: TAB_BAR_BASE_HEIGHT + insets.bottom,
          paddingTop: Spacing.three - Spacing.two,
          paddingBottom: Math.max(insets.bottom, Spacing.two),
          paddingHorizontal: Spacing.two,
          shadowColor: isDark ? UIColors.shadow.dark : UIColors.shadow.light,
          shadowOffset: { width: 0, height: isDark ? -3 : -2 },
          shadowOpacity: isDark ? 0.2 : 0.14,
          shadowRadius: isDark ? 6 : 5,
          elevation: Platform.OS === 'android' ? 6 : 0,
        },
        tabBarLabelStyle: {
          textTransform: 'none',
          fontSize: 10,
          marginTop: Spacing.half,
          marginBottom: 0,
        },
      })}>
      <Tabs.Screen name={APP_ROUTES.home} options={{ title: 'HOME' }} />
      <Tabs.Screen
        name={APP_ROUTES.capture}
        options={{ title: 'CAPTURE' }}
        listeners={{
          tabPress: (event) => {
            event.preventDefault();
            router.replace(`/${APP_ROUTES.capture}`);
          },
        }}
      />
      <Tabs.Screen name={APP_ROUTES.search} options={{ title: 'SEARCH' }} />
      <Tabs.Screen
        name={APP_ROUTES.help}
        options={{ title: 'HELP' }}
        listeners={{
          tabPress: (event) => {
            event.preventDefault();
            router.replace({
              pathname: `/${APP_ROUTES.help}`,
              params: {},
            });
          },
        }}
      />
      <Tabs.Screen
        name={APP_ROUTES.tools}
        options={{ title: 'SYSTEM' }}
        listeners={({ navigation }) => ({
          tabPress: (event) => {
            event.preventDefault();
            router.replace(`/${APP_ROUTES.tools}`);
          },
          blur: () => {
            const tabState = navigation.getState();
            const toolsRoute = tabState.routes.find((r) => r.name === APP_ROUTES.tools) as
              | { state?: { key: string; index?: number; routes: { name?: string }[] } }
              | undefined;
            const stackState = toolsRoute?.state;
            if (!stackState?.key || !stackState.routes?.length) return;
            const idx =
              typeof stackState.index === 'number' ? stackState.index : stackState.routes.length - 1;
            const top = stackState.routes[idx];
            if (top?.name === SETTINGS_ROUTE) {
              navigation.dispatch({
                ...StackActions.popToTop(),
                target: stackState.key,
              });
            }
          },
        })}
      />
      <Tabs.Screen name="note/[id]" options={{ href: null }} />
      <Tabs.Screen name="settings" options={{ href: null }} />
      <Tabs.Screen name="index" options={{ href: null }} />
      <Tabs.Screen name="explore" options={{ href: null }} />
    </Tabs>
  );
}
