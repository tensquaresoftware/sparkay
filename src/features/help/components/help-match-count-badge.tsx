import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
type HelpMatchCountBadgeProps = {
  count: string;
  /** Filled circle (main color in help copy). */
  fillColor: string;
  /** Digit color — matches the accordion panel background in help. */
  labelColor: string;
};

/** Help example of the Search match-count badge (inverted colors vs the live header). */
export function HelpMatchCountBadge({ count, fillColor, labelColor }: HelpMatchCountBadgeProps) {
  return (
    <View style={[styles.badge, styles.circle, { backgroundColor: fillColor }]}>
      <ThemedText type="small" style={[styles.text, { color: labelColor }]}>
        {count}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -1,
  },
  circle: {
    width: 18,
    height: 18,
    borderRadius: 9,
  },
  text: {
    fontWeight: '700',
    fontSize: 10,
    lineHeight: 10,
    marginTop: 2,
  },
});
