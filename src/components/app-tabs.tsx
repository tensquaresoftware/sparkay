import { Tabs } from 'expo-router';
import React from 'react';
import { Platform, useColorScheme } from 'react-native';

import { Colors, UIColors } from '@/constants/theme';
import { APP_ROUTES } from '@/shared/constants/app-routes';

export default function AppTabs() {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'unspecified' ? 'light' : scheme];
  const isDark = scheme === 'dark';

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: UIColors.brand.primary,
        tabBarInactiveTintColor: isDark ? UIColors.neutral.white : UIColors.neutral.black,
        sceneStyle: { backgroundColor: colors.background },
        tabBarStyle: {
          backgroundColor: isDark
            ? Colors.dark.backgroundElement
            : UIColors.noteCards.recent.light.background,
          borderTopColor: isDark ? '#444444' : UIColors.input.borderLight,
          borderTopWidth: 1,
          shadowColor: isDark ? '#B0B4BA' : '#1A1A1A',
          shadowOffset: { width: 0, height: isDark ? -7 : -6 },
          shadowOpacity: isDark ? 0.34 : 0.22,
          shadowRadius: isDark ? 14 : 11,
          elevation: Platform.OS === 'android' ? 13 : 0,
        },
        tabBarLabelStyle: { textTransform: 'none' },
      }}>
      <Tabs.Screen name={APP_ROUTES.home} options={{ title: 'HOME' }} />
      <Tabs.Screen name={APP_ROUTES.capture} options={{ title: 'CAPTURE' }} />
      <Tabs.Screen name={APP_ROUTES.search} options={{ title: 'SEARCH' }} />
      <Tabs.Screen name={APP_ROUTES.tools} options={{ title: 'SYSTEM' }} />
      <Tabs.Screen name="settings" options={{ href: null }} />
      <Tabs.Screen name="index" options={{ href: null }} />
      <Tabs.Screen name="explore" options={{ href: null }} />
    </Tabs>
  );
}
