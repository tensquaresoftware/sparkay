import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';

export function SearchHelpCard() {
  return (
    <ThemedView type="backgroundElement" style={styles.card}>
      <ThemedText type="smallBold">Search Tips</ThemedText>
      <View style={styles.list}>
        <ThemedText type="small">• Use plain words for flexible search</ThemedText>
        <ThemedText type="small">• `+word` means required word</ThemedText>
        <ThemedText type="small">• `-word` means excluded word</ThemedText>
      </View>
      <ThemedText type="small" themeColor="textSecondary">
        Example: `+ambient +choir -drum`
      </ThemedText>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    padding: Spacing.two,
    gap: Spacing.one,
  },
  list: {
    gap: 2,
  },
});
