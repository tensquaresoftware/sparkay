import { Tabs } from 'expo-router';
import React from 'react';
import { useColorScheme } from 'react-native';

import { Colors } from '@/constants/theme';
import { APP_ROUTES } from '@/shared/constants/app-routes';

export default function AppTabs() {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'unspecified' ? 'light' : scheme];

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.text,
        tabBarInactiveTintColor: colors.textSecondary,
        sceneStyle: { backgroundColor: colors.background },
        tabBarStyle: {
          backgroundColor: colors.background,
          borderTopColor: colors.backgroundSelected,
        },
        tabBarLabelStyle: { textTransform: 'none' },
      }}>
      <Tabs.Screen name={APP_ROUTES.home} options={{ title: 'Home' }} />
      <Tabs.Screen name={APP_ROUTES.capture} options={{ title: 'Capture' }} />
      <Tabs.Screen name={APP_ROUTES.search} options={{ title: 'Search' }} />
      <Tabs.Screen name={APP_ROUTES.settings} options={{ title: 'Settings' }} />
      <Tabs.Screen name="index" options={{ href: null }} />
      <Tabs.Screen name="explore" options={{ href: null }} />
    </Tabs>
  );
}
