import { BottomTabBar, type BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { StyleSheet, View } from 'react-native';

import { useDatabaseBusy } from '@/features/tools/store/database-busy-store';

export function AppTabBar(props: BottomTabBarProps) {
  const isDatabaseBusy = useDatabaseBusy();

  return (
    <View
      pointerEvents={isDatabaseBusy ? 'none' : 'auto'}
      style={isDatabaseBusy ? styles.busy : undefined}>
      <BottomTabBar {...props} />
    </View>
  );
}

const styles = StyleSheet.create({
  busy: {
    opacity: 0.42,
  },
});
