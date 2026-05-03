import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors, Spacing, UIColors } from '@/constants/theme';
import { useRecentNotes } from '@/features/home/store/recent-notes-store';
import { createNoteNavigationSession } from '@/features/notes/store/note-navigation-session-store';
import { ResultsList } from '@/features/search/components/results-list';
import { SearchHelpCard } from '@/features/search/components/search-help-card';
import { useSearch } from '@/features/search/hooks/use-search';
import { setListDisplayMode, useListDisplayMode } from '@/features/search/store/list-display-mode-store';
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
  const listDisplayMode = useListDisplayMode();
  const [focusedNoteId, setFocusedNoteId] = useState<string | null>(null);

  useEffect(() => {
    if (queryFromParams === undefined) {
      return;
    }
    setQuery(queryFromParams);
  }, [queryFromParams, setQuery]);

  useEffect(() => {
    if (focusedFromParams === undefined) {
      return;
    }
    setFocusedNoteId(focusedFromParams || null);
  }, [focusTick, focusedFromParams]);

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.scrollContent}
      stickyHeaderIndices={[0]}>
      <View
        style={[styles.headerBar, { paddingTop: insets.top + Spacing.half }, getHeaderBarShadowStyle(isDark)]}>
        <View style={styles.headerContent}>
          <ThemedText style={styles.headerTitle}>Find Notes</ThemedText>
          <View style={styles.modeToggleGroup}>
            <Pressable
              onPress={() => setListDisplayMode('infinite')}
              hitSlop={8}
              style={({ pressed }) => [styles.modeIconButton, pressed ? styles.modeTogglePressed : null]}>
              <Ionicons
                name="swap-vertical-outline"
                size={17}
                color={listDisplayMode === 'infinite' ? UIColors.neutral.white : UIColors.icon.inactiveOnOrangeBar}
              />
            </Pressable>
            <Pressable
              onPress={() => setListDisplayMode('pagination')}
              hitSlop={8}
              style={({ pressed }) => [styles.modeIconButton, pressed ? styles.modeTogglePressed : null]}>
              <Ionicons
                name="grid"
                size={15}
                color={listDisplayMode === 'pagination' ? UIColors.neutral.white : UIColors.icon.inactiveOnOrangeBar}
              />
            </Pressable>
          </View>
        </View>
      </View>
      <ThemedView style={styles.container}>
        <Pressable style={styles.content} onPress={() => setFocusedNoteId(null)}>
          <ThemedText type="smallBold">Look For Inspiration...</ThemedText>
          <View style={styles.searchInputWrapper}>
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
            {query.trim().length > 0 ? (
              <Pressable
                onPress={() => setQuery('')}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Clear search"
                style={({ pressed }) => [styles.clearSearchButton, pressed ? styles.clearSearchButtonPressed : null]}>
                <ThemedText style={styles.clearSearchButtonText}>×</ThemedText>
              </Pressable>
            ) : null}
          </View>

          <SearchHelpCard />
          <ThemedText type="smallBold">
            {hasQuery ? 'Matching Notes' : 'Recent Notes'}
          </ThemedText>
          <ResultsList
            notes={filteredNotes}
            variant={hasQuery ? 'matching' : 'recent'}
            displayMode={listDisplayMode}
            paginationResetKey={hasQuery ? `q:${query}` : 'recent'}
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
    paddingBottom: Spacing.three,
  },
  container: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'stretch',
  },
  headerBar: {
    backgroundColor: UIColors.brand.primary,
    paddingBottom: Spacing.one + 7,
    paddingHorizontal: Spacing.three,
  },
  headerTitle: {
    color: UIColors.neutral.white,
    textAlign: 'center',
    fontSize: 18,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    fontWeight: 700,
    marginTop: -1,
  },
  headerContent: {
    minHeight: 24,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  modeToggleGroup: {
    position: 'absolute',
    right: 0,
    height: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
  },
  modeIconButton: {
    width: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeTogglePressed: {
    opacity: 0.7,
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
    paddingRight: 38,
    paddingVertical: 6,
    fontSize: 15,
  },
  searchInputWrapper: {
    position: 'relative',
    justifyContent: 'center',
  },
  clearSearchButton: {
    position: 'absolute',
    right: Spacing.two,
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: UIColors.brand.primary,
  },
  clearSearchButtonPressed: {
    backgroundColor: UIColors.brand.primaryPressed,
  },
  clearSearchButtonText: {
    color: UIColors.neutral.white,
    fontSize: 16,
    lineHeight: 16,
    fontWeight: 700,
    textAlign: 'center',
  },
});
