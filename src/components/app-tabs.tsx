import { Tabs, useRouter } from 'expo-router';
import React from 'react';
import { Text, type TextProps } from 'react-native';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { StackActions } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppTabBar } from '@/components/app-tab-bar';
import { buildAppTabScreenOptions } from '@/components/app-tab-options';
import { Colors, Spacing } from '@/constants/theme';
import {
  handleCaptureTabPressIfLeavingDirty,
  type CaptureTabPressAlertCopy,
} from '@/features/capture/utils/capture-tab-press-guard';
import { useMainColor } from '@/hooks/use-main-color';
import { useTranslation } from '@/i18n/use-translation';
import { APP_ROUTES } from '@/shared/constants/app-routes';
import type { EventArg, NavigationProp, ParamListBase } from '@react-navigation/native';

const SETTINGS_ROUTE = 'settings';
const TAB_BAR_LABEL_FONT_SIZE = 9;

function AppTabBarLabel({ color, children }: { color: string; children: string }) {
  const labelProps: TextProps = {
    numberOfLines: 1,
    adjustsFontSizeToFit: true,
    minimumFontScale: 0.75,
    allowFontScaling: false,
    style: {
      color,
      fontSize: TAB_BAR_LABEL_FONT_SIZE,
      lineHeight: TAB_BAR_LABEL_FONT_SIZE + 2,
      fontWeight: '600',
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
  navigateToTarget: (targetRouteName: string) => void,
) {
  handleCaptureTabPressIfLeavingDirty(e, navigation, copy, navigateToTarget);
}

function popToolsStackIfOnSettings(navigation: NavigationProp<ParamListBase>) {
  const tabState = navigation.getState();
  const toolsRoute = tabState.routes.find((route: { name: string }) => route.name === APP_ROUTES.tools) as
    | { state?: { key: string; index?: number; routes: { name?: string }[] } }
    | undefined;
  const stackState = toolsRoute?.state;
  if (!stackState?.key || !stackState.routes?.length) {
    return;
  }
  const idx = typeof stackState.index === 'number' ? stackState.index : stackState.routes.length - 1;
  const top = stackState.routes[idx];
  if (top?.name === SETTINGS_ROUTE) {
    navigation.dispatch({
      ...StackActions.popToTop(),
      target: stackState.key,
    });
  }
}

function navigateTabListeners(
  copy: CaptureTabPressAlertCopy,
): ({ navigation }: { navigation: NavigationProp<ParamListBase> }) => {
  tabPress: (event: EventArg<'tabPress', true>) => void;
} {
  return ({ navigation }) => ({
    tabPress: (event) => {
      guardCaptureTabPress(event, navigation, copy, (targetRouteName) => {
        navigation.navigate(targetRouteName);
      });
    },
  });
}

function replaceTabListeners(
  copy: CaptureTabPressAlertCopy,
  replace: () => void,
  onBlur?: (navigation: NavigationProp<ParamListBase>) => void,
) {
  return ({ navigation }: { navigation: NavigationProp<ParamListBase> }) => ({
    tabPress: (event: EventArg<'tabPress', true>) => {
      replaceAfterGuard(event, navigation, copy, replace);
    },
    blur: onBlur ? () => onBlur(navigation) : undefined,
  });
}

function captureTabListeners(
  copy: CaptureTabPressAlertCopy,
  router: ReturnType<typeof useRouter>,
) {
  return ({ navigation }: { navigation: NavigationProp<ParamListBase> }) => ({
    tabPress: (event: EventArg<'tabPress', true>) => {
      guardCaptureTabPress(event, navigation, copy, (targetRouteName) => {
        navigation.navigate(targetRouteName);
      });
      if (event.defaultPrevented) {
        return;
      }
      event.preventDefault();
      router.replace(`/${APP_ROUTES.capture}`);
    },
  });
}

function useAppTabsChrome() {
  const insets = useSafeAreaInsets();
  const mainColor = useMainColor();
  const scheme = useColorScheme();
  return {
    isDark: scheme === 'dark',
    backgroundColor: Colors[scheme].background,
    mainColor: mainColor.mainColor,
    insetsBottom: insets.bottom,
  };
}

function replaceAfterGuard(
  event: EventArg<'tabPress', true>,
  navigation: NavigationProp<ParamListBase>,
  copy: CaptureTabPressAlertCopy,
  replace: () => void,
) {
  guardCaptureTabPress(event, navigation, copy, replace);
  if (event.defaultPrevented) {
    return;
  }
  event.preventDefault();
  replace();
}

export default function AppTabs() {
  const { t } = useTranslation();
  const copy = captureTabPressAlertCopy(t);
  const router = useRouter();
  const chrome = useAppTabsChrome();

  return (
    <Tabs
      tabBar={(props) => <AppTabBar {...props} />}
      screenOptions={({ route }) =>
        buildAppTabScreenOptions({
          routeName: route.name,
          mainColor: chrome.mainColor,
          isDark: chrome.isDark,
          backgroundColor: chrome.backgroundColor,
          insetsBottom: chrome.insetsBottom,
          tabBarLabel: (props) => <AppTabBarLabel {...props} />,
        })
      }>
      <Tabs.Screen name={APP_ROUTES.home} options={{ title: t('tabs.home') }} listeners={navigateTabListeners(copy)} />
      <Tabs.Screen name={APP_ROUTES.capture} options={{ title: t('tabs.capture') }} listeners={captureTabListeners(copy, router)} />
      <Tabs.Screen name={APP_ROUTES.search} options={{ title: t('tabs.search') }} listeners={navigateTabListeners(copy)} />
      <Tabs.Screen
        name={APP_ROUTES.help}
        options={{ title: t('tabs.help') }}
        listeners={replaceTabListeners(copy, () => router.replace({ pathname: `/${APP_ROUTES.help}`, params: {} }))}
      />
      <Tabs.Screen
        name={APP_ROUTES.tools}
        options={{ title: t('tabs.system') }}
        listeners={replaceTabListeners(copy, () => router.replace(`/${APP_ROUTES.tools}`), popToolsStackIfOnSettings)}
      />
      <Tabs.Screen name="note/[id]" options={{ href: null }} />
      <Tabs.Screen name="settings" options={{ href: null }} />
      <Tabs.Screen name="index" options={{ href: null }} />
      <Tabs.Screen name="explore" options={{ href: null }} />
    </Tabs>
  );
}
