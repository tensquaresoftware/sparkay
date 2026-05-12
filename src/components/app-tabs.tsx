import { Tabs, useRouter } from 'expo-router';
import React from 'react';
import { Platform, useColorScheme } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { Colors, UIColors } from '@/constants/theme';
import { APP_ROUTES } from '@/shared/constants/app-routes';

export default function AppTabs() {
  const router = useRouter();
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'unspecified' ? 'light' : scheme];
  const isDark = scheme === 'dark';
  const iconNameByRoute: Partial<Record<string, React.ComponentProps<typeof Ionicons>['name']>> = {
    [APP_ROUTES.home]: 'home',
    [APP_ROUTES.capture]: 'create',
    [APP_ROUTES.search]: 'sparkles',
    [APP_ROUTES.tools]: 'cog',
    [APP_ROUTES.debug]: 'bug',
  };

  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: route.name === APP_ROUTES.debug ? UIColors.danger.soft : UIColors.brand.primary,
        tabBarInactiveTintColor: isDark ? UIColors.neutral.white : UIColors.neutral.black,
        tabBarIcon: ({ color, size }) => (
          <Ionicons name={iconNameByRoute[route.name] ?? 'ellipse'} size={size} color={color} />
        ),
        sceneStyle: { backgroundColor: colors.background },
        tabBarStyle: {
          backgroundColor: isDark
            ? Colors.dark.backgroundElement
            : UIColors.noteCards.recent.light.background,
          borderTopColor: isDark ? UIColors.input.borderDarkSubtle : UIColors.input.borderLight,
          borderTopWidth: 1,
          shadowColor: isDark ? UIColors.shadow.dark : UIColors.shadow.light,
          shadowOffset: { width: 0, height: isDark ? -3 : -2 },
          shadowOpacity: isDark ? 0.2 : 0.14,
          shadowRadius: isDark ? 6 : 5,
          elevation: Platform.OS === 'android' ? 6 : 0,
        },
        tabBarLabelStyle: { textTransform: 'none' },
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
      <Tabs.Screen name={APP_ROUTES.tools} options={{ title: 'SYSTEM' }} />
      <Tabs.Screen name={APP_ROUTES.debug} options={{ title: 'DEBUG' }} />
      <Tabs.Screen name="note/[id]" options={{ href: null }} />
      <Tabs.Screen name="settings" options={{ href: null }} />
      <Tabs.Screen name="index" options={{ href: null }} />
      <Tabs.Screen name="explore" options={{ href: null }} />
    </Tabs>
  );
}
