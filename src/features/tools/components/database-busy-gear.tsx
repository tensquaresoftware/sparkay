import { Ionicons } from '@expo/vector-icons';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { UIColors } from '@/constants/theme';

type DatabaseBusyGearProps = {
  reduceMotion: boolean;
  /** Subdued main color (inactive icon tone on header bars) — fills the disc. */
  discColor: string;
  size?: number;
};

/**
 * Busy cue: subdued main-color disc + white sync arrows.
 * `sync-circle` is single-fill in Ionicons (white disc + tinted arrows), so we draw the disc
 * with a View and use `sync` for the arrows only.
 */
export function DatabaseBusyGear({ reduceMotion, discColor, size = 20 }: DatabaseBusyGearProps) {
  const rotation = useSharedValue(0);
  const arrowSize = Math.max(12, Math.round(size * 0.58));

  useEffect(() => {
    if (reduceMotion) {
      cancelAnimation(rotation);
      rotation.value = 0;
      return;
    }

    rotation.value = withRepeat(
      withTiming(360, { duration: 1400, easing: Easing.linear }),
      -1,
      false
    );

    return () => {
      cancelAnimation(rotation);
    };
  }, [reduceMotion, rotation]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  const icon = (
    <View style={[styles.disc, { width: size, height: size, borderRadius: size / 2, backgroundColor: discColor }]}>
      <Ionicons name="sync" size={arrowSize} color={UIColors.neutral.white} />
    </View>
  );

  if (reduceMotion) {
    return icon;
  }

  return <Animated.View style={animatedStyle}>{icon}</Animated.View>;
}

const styles = StyleSheet.create({
  disc: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
