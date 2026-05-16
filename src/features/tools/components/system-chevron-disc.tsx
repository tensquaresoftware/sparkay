import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { UIColors } from '@/constants/theme';

/** Matches note-detail nav carets: widen horizontally without mirroring (avoids flaky `scaleX: -1`). */
const CARET_SCALE_X = 1.28;

type SystemChevronDiscProps = {
  direction: 'back' | 'forward';
  /** Accent primary color from `useMainColor()`. */
  mainColor: string;
  /**
   * When set, overrides the disc fill (`hub`: default `mainColor`; `subPage`: default white).
   */
  discColor?: string;
  /**
   * When set, overrides the caret color (`hub`: default white; `subPage`: default `mainColor`).
   */
  symbolColor?: string;
  /**
   * `hub` — colored disc + white caret (System root rows).
   * `subPage` — white disc + colored caret (Settings / Database / Debug headers on accent bar).
   */
  appearance: 'hub' | 'subPage';
  diameter?: number;
};

const DEFAULT_DIAMETER = 22;

export function SystemChevronDisc({
  direction,
  mainColor,
  discColor: discColorProp,
  symbolColor: symbolColorProp,
  appearance,
  diameter = DEFAULT_DIAMETER,
}: SystemChevronDiscProps) {
  const iconSize = Math.max(12, Math.round(diameter * 0.52));
  const iconName = direction === 'back' ? 'caret-back' : 'caret-forward';
  const discColor =
    discColorProp ?? (appearance === 'hub' ? mainColor : UIColors.neutral.white);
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
        name={iconName}
        size={iconSize}
        color={symbolColor}
        style={[
          styles.caretWide,
          direction === 'back' ? styles.caretBackInDisc : styles.caretForwardInDisc,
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
  caretWide: {
    transform: [{ scaleX: CARET_SCALE_X }],
  },
  caretBackInDisc: {
    marginRight: 2,
  },
  caretForwardInDisc: {
    marginLeft: 2,
  },
});
