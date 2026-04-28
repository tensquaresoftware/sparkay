import { ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors, Spacing, UIColors } from '@/constants/theme';
import { useRecentNotes } from '@/features/home/store/recent-notes-store';
import { ResultsList } from '@/features/search/components/results-list';
import { SearchHelpCard } from '@/features/search/components/search-help-card';
import { useSearch } from '@/features/search/hooks/use-search';
import { useTheme } from '@/hooks/use-theme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export function SearchScreen() {
  const notes = useRecentNotes();
  const { query, setQuery, filteredNotes, hasQuery } = useSearch(notes);
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.scrollContent}
      stickyHeaderIndices={[0]}>
      <View style={[styles.headerBar, { paddingTop: insets.top + Spacing.half }]}>
        <ThemedText style={styles.headerTitle}>Search for Notes</ThemedText>
      </View>
      <ThemedView style={styles.container}>
        <View style={styles.content}>
          <ThemedText type="smallBold">Find Inspiration</ThemedText>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Example: +ambient -drum choir"
            placeholderTextColor={UIColors.input.placeholder}
            style={[
              styles.searchInput,
              {
                backgroundColor:
                  theme.background === Colors.dark.background
                    ? Colors.dark.backgroundElement
                    : theme.background,
                color: theme.text,
                borderColor: theme.backgroundSelected,
              },
            ]}
          />

          <SearchHelpCard />
          <ThemedText type="smallBold">
            {hasQuery ? 'Matching Notes' : 'Recent Notes'}
          </ThemedText>
          <ResultsList notes={filteredNotes} variant={hasQuery ? 'matching' : 'recent'} />
        </View>
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  container: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'stretch',
  },
  headerBar: {
    backgroundColor: UIColors.brand.primary,
    paddingBottom: Spacing.one,
    paddingHorizontal: Spacing.three,
  },
  headerTitle: {
    color: UIColors.neutral.white,
    textAlign: 'center',
    fontSize: 18,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    fontWeight: 700,
    marginTop: -5,
  },
  content: {
    width: '100%',
    maxWidth: 480,
    gap: Spacing.two,
    alignSelf: 'center',
    paddingHorizontal: Spacing.three,
    marginTop: Spacing.one + 5,
  },
  searchInput: {
    minHeight: 40,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: Spacing.two,
    paddingVertical: 6,
    fontSize: 15,
  },
});
