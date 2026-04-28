import { Tabs } from 'expo-router';
import React from 'react';
import { useColorScheme } from 'react-native';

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
          borderTopColor: isDark ? UIColors.noteCards.recent.dark.band : colors.backgroundSelected,
        },
        tabBarLabelStyle: { textTransform: 'none' },
      }}>
      <Tabs.Screen name={APP_ROUTES.home} options={{ title: 'Home' }} />
      <Tabs.Screen name={APP_ROUTES.capture} options={{ title: 'Capture' }} />
      <Tabs.Screen name={APP_ROUTES.search} options={{ title: 'Search' }} />
      <Tabs.Screen name={APP_ROUTES.tools} options={{ title: 'Tools' }} />
      <Tabs.Screen name="index" options={{ href: null }} />
      <Tabs.Screen name="explore" options={{ href: null }} />
    </Tabs>
  );
}
