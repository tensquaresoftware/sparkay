import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors, Spacing, UIColors } from '@/constants/theme';
import { useRecentNotes } from '@/features/home/store/recent-notes-store';
import { createNoteNavigationSession } from '@/features/notes/store/note-navigation-session-store';
import { ResultsList } from '@/features/search/components/results-list';
import { SearchHelpCard } from '@/features/search/components/search-help-card';
import { useSearch } from '@/features/search/hooks/use-search';
import { useTheme } from '@/hooks/use-theme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { APP_ROUTES } from '@/shared/constants/app-routes';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { getHeaderBarShadowStyle } from '@/shared/styles/header-bar-shadow';

export function SearchScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ focusedNoteId?: string | string[]; focusTick?: string | string[]; q?: string | string[] }>();
  const focusedFromParams = Array.isArray(params.focusedNoteId) ? params.focusedNoteId[0] : params.focusedNoteId;
  const focusTick = Array.isArray(params.focusTick) ? params.focusTick[0] : params.focusTick;
  const queryFromParams = Array.isArray(params.q) ? params.q[0] : params.q;
  const notes = useRecentNotes();
  const { query, setQuery, filteredNotes, hasQuery } = useSearch(notes);
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const isDark = useColorScheme() === 'dark';
  const [focusedNoteId, setFocusedNoteId] = useState<string | null>(null);

  useEffect(() => {
    if (queryFromParams && queryFromParams !== query) {
      setQuery(queryFromParams);
    }
  }, [queryFromParams, query, setQuery]);

  useEffect(() => {
    if (!focusedFromParams) {
      return;
    }
    setFocusedNoteId(focusedFromParams);
  }, [focusTick, focusedFromParams]);

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.scrollContent}
      stickyHeaderIndices={[0]}>
      <View
        style={[styles.headerBar, { paddingTop: insets.top + Spacing.half }, getHeaderBarShadowStyle(isDark)]}>
        <ThemedText style={styles.headerTitle}>Search for Notes</ThemedText>
      </View>
      <ThemedView style={styles.container}>
        <Pressable style={styles.content} onPress={() => setFocusedNoteId(null)}>
          <ThemedText type="smallBold">Find Inspiration</ThemedText>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Example: +ambient -drum choir"
            placeholderTextColor={Colors.light.textSecondary}
            style={[
              styles.searchInput,
              {
                backgroundColor:
                  theme.background === Colors.dark.background
                    ? UIColors.brand.secondaryDark
                    : UIColors.brand.secondary,
                color: UIColors.neutral.black,
                borderColor: UIColors.brand.primary,
              },
            ]}
          />

          <SearchHelpCard />
          <ThemedText type="smallBold">
            {hasQuery ? 'Matching Notes' : 'Recent Notes'}
          </ThemedText>
          <ResultsList
            notes={filteredNotes}
            variant={hasQuery ? 'matching' : 'recent'}
            focusedNoteId={focusedNoteId}
            onPressNote={(note) => {
              const sessionId = createNoteNavigationSession({
                source: 'search',
                ids: filteredNotes.map((entry) => entry.id),
                originId: note.id,
                query,
              });
              router.push({
                pathname: `/${APP_ROUTES.note}/${note.id}`,
                params: {
                  sessionId,
                  from: APP_ROUTES.search,
                  focusedNoteId: note.id,
                  originId: note.id,
                  q: query,
                },
              });
            }}
          />
        </Pressable>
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
    borderWidth: 2,
    paddingHorizontal: Spacing.two,
    paddingVertical: 6,
    fontSize: 15,
  },
});
