import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { UIColors } from '@/constants/theme';

type SystemChevronDiscProps = {
  direction: 'back' | 'forward';
  /** Accent primary color from `useMainColor()`. */
  mainColor: string;
  /**
   * When set, overrides the play triangle color (`hub`: default white; `subPage`: default `mainColor`).
   */
  symbolColor?: string;
  /**
   * `hub` — colored disc + white play triangle (System root rows).
   * `subPage` — white disc + colored triangle (Settings / Database / Debug headers on accent bar).
   */
  appearance: 'hub' | 'subPage';
  diameter?: number;
};

const DEFAULT_DIAMETER = 22;
/** Slightly smaller ratio so the play glyph sits comfortably in the circle. */
const ICON_SIZE_RATIO = 0.48;

export function SystemChevronDisc({
  direction,
  mainColor,
  symbolColor: symbolColorProp,
  appearance,
  diameter = DEFAULT_DIAMETER,
}: SystemChevronDiscProps) {
  const iconSize = Math.round(diameter * ICON_SIZE_RATIO);
  const discColor = appearance === 'hub' ? mainColor : UIColors.neutral.white;
  const symbolColor =
    symbolColorProp ?? (appearance === 'hub' ? UIColors.neutral.white : mainColor);

  return (
    <View
      style={[
        styles.disc,
        {
          width: diameter,
          height: diameter,
          borderRadius: diameter / 2,
          backgroundColor: discColor,
        },
      ]}>
      <Ionicons
        name="play"
        size={iconSize}
        color={symbolColor}
        style={[
          styles.playTriangle,
          direction === 'back' ? styles.playLeft : styles.playRight,
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  disc: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  /** Same family as note-detail navigation: Ionicons play triangle, direction via flip + nudge. */
  playTriangle: {},
  playRight: {
    marginLeft: 2,
  },
  playLeft: {
    transform: [{ scaleX: -1 }],
    marginRight: 2,
  },
});
