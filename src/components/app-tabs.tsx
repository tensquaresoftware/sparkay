import { Tabs, useRouter } from 'expo-router';
import React from 'react';
import { Platform, Text, type TextProps } from 'react-native';
import type { BottomTabNavigationOptions } from '@react-navigation/bottom-tabs';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { Ionicons } from '@expo/vector-icons';
import { StackActions } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppTabBar } from '@/components/app-tab-bar';
import { Colors, Spacing, UIColors } from '@/constants/theme';
import {
  handleCaptureTabPressIfLeavingDirty,
  type CaptureTabPressAlertCopy,
} from '@/features/capture/utils/capture-tab-press-guard';
import { useMainColor } from '@/hooks/use-main-color';
import { useTranslation } from '@/i18n/use-translation';
import { APP_ROUTES } from '@/shared/constants/app-routes';
import type { EventArg, NavigationProp, ParamListBase } from '@react-navigation/native';

/** Pop System stack to hub when leaving the tab from Settings — avoids a one-frame Settings flash on return. */
const SETTINGS_ROUTE = 'settings';

const TAB_BAR_BASE_HEIGHT = Platform.OS === 'ios' ? 43 : 47;

/** Fits long FR labels (e.g. RECHERCHE) in five equal tab slots without ellipsis. */
const TAB_BAR_LABEL_FONT_SIZE = 9;

/** Default tab item padding in React Navigation (`tabVerticalUiKit`) is 5 — we tighten it. */
const TAB_ITEM_PADDING_VERTICAL = 2;
const TAB_ITEM_PADDING_HORIZONTAL = 0;

/** help-circle and cog read smaller than home/create/sparkles at the same pt size. */
const TAB_ICON_SIZE_BOOST_BY_ROUTE: Partial<Record<string, number>> = {
  [APP_ROUTES.help]: 2,
  [APP_ROUTES.tools]: 2,
};

const TAB_ICON_MAX_SIZE = 23;

type TabBarLabelProps = Parameters<NonNullable<BottomTabNavigationOptions['tabBarLabel']>>[0];

function AppTabBarLabel({ color, children }: TabBarLabelProps) {
  const labelProps: TextProps = {
    numberOfLines: 1,
    adjustsFontSizeToFit: true,
    minimumFontScale: 0.75,
    allowFontScaling: false,
    style: {
      color,
      fontSize: TAB_BAR_LABEL_FONT_SIZE,
      lineHeight: TAB_BAR_LABEL_FONT_SIZE + 2,
      fontWeight: '700',
      marginTop: Spacing.half,
      width: '100%',
      textAlign: 'center',
    },
  };

  return <Text {...labelProps}>{children}</Text>;
}

function captureTabPressAlertCopy(t: ReturnType<typeof useTranslation>['t']): CaptureTabPressAlertCopy {
  return {
    discardTitle: t('capture.alerts.discardTitle'),
    discardMessageEdit: t('capture.alerts.discardMessageEdit'),
    discardMessageNew: t('capture.alerts.discardMessageNew'),
    stay: t('capture.alerts.stay'),
    discard: t('capture.alerts.discard'),
  };
}

function guardCaptureTabPress(
  e: EventArg<'tabPress', true>,
  navigation: NavigationProp<ParamListBase>,
  copy: CaptureTabPressAlertCopy,
  navigateToTarget: (targetRouteName: string) => void
) {
  handleCaptureTabPressIfLeavingDirty(e, navigation, copy, navigateToTarget);
}

export default function AppTabs() {
  const { t } = useTranslation();
  const captureTabPressCopy = captureTabPressAlertCopy(t);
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
              size={Math.min(size, TAB_ICON_MAX_SIZE) + iconBoost}
              color={color}
            />
          );
        },
        tabBarIconStyle: {
          marginBottom: 0,
        },
        sceneStyle: { backgroundColor: colors.background },
        tabBarItemStyle: {
          flex: 1,
          minWidth: 0,
          alignSelf: 'stretch',
          justifyContent: 'center',
          alignItems: 'center',
          paddingTop: TAB_ITEM_PADDING_VERTICAL,
          paddingBottom: TAB_ITEM_PADDING_VERTICAL,
          paddingHorizontal: TAB_ITEM_PADDING_HORIZONTAL,
        },
        tabBarStyle: {
          backgroundColor: isDark
            ? Colors.dark.backgroundElement
            : UIColors.noteCards.recent.light.background,
          borderTopColor: isDark ? UIColors.input.borderDarkSubtle : UIColors.input.borderLight,
          borderTopWidth: 1,
          height: TAB_BAR_BASE_HEIGHT + insets.bottom,
          paddingTop: Spacing.one,
          paddingBottom: Math.max(insets.bottom, Spacing.two),
          paddingHorizontal: 0,
          shadowColor: isDark ? UIColors.shadow.dark : UIColors.shadow.light,
          shadowOffset: { width: 0, height: isDark ? -3 : -2 },
          shadowOpacity: isDark ? 0.2 : 0.14,
          shadowRadius: isDark ? 6 : 5,
          elevation: Platform.OS === 'android' ? 6 : 0,
        },
        tabBarAllowFontScaling: false,
        tabBarLabel: (props) => <AppTabBarLabel {...props} />,
      })}>
      <Tabs.Screen
        name={APP_ROUTES.home}
        options={{ title: t('tabs.home') }}
        listeners={({ navigation }) => ({
          tabPress: (e) => {
            guardCaptureTabPress(e, navigation, captureTabPressCopy, (targetRouteName) => {
              navigation.navigate(targetRouteName);
            });
          },
        })}
      />
      <Tabs.Screen
        name={APP_ROUTES.capture}
        options={{ title: t('tabs.capture') }}
        listeners={({ navigation }) => ({
          tabPress: (event) => {
            guardCaptureTabPress(event, navigation, captureTabPressCopy, (targetRouteName) => {
              navigation.navigate(targetRouteName);
            });
            if (event.defaultPrevented) {
              return;
            }
            event.preventDefault();
            router.replace(`/${APP_ROUTES.capture}`);
          },
        })}
      />
      <Tabs.Screen
        name={APP_ROUTES.search}
        options={{ title: t('tabs.search') }}
        listeners={({ navigation }) => ({
          tabPress: (e) => {
            guardCaptureTabPress(e, navigation, captureTabPressCopy, (targetRouteName) => {
              navigation.navigate(targetRouteName);
            });
          },
        })}
      />
      <Tabs.Screen
        name={APP_ROUTES.help}
        options={{ title: t('tabs.help') }}
        listeners={({ navigation }) => ({
          tabPress: (event) => {
            guardCaptureTabPress(event, navigation, captureTabPressCopy, () => {
              router.replace({
                pathname: `/${APP_ROUTES.help}`,
                params: {},
              });
            });
            if (event.defaultPrevented) {
              return;
            }
            event.preventDefault();
            router.replace({
              pathname: `/${APP_ROUTES.help}`,
              params: {},
            });
          },
        })}
      />
      <Tabs.Screen
        name={APP_ROUTES.tools}
        options={{ title: t('tabs.system') }}
        listeners={({ navigation }) => ({
          tabPress: (event) => {
            guardCaptureTabPress(event, navigation, captureTabPressCopy, () => {
              router.replace(`/${APP_ROUTES.tools}`);
            });
            if (event.defaultPrevented) {
              return;
            }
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
