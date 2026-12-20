import { StyleSheet, View } from 'react-native';

import { ScreenScrollLayout } from '@/components/screen-scroll-layout';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { DismissKeyboardPressable } from '@/components/ui/dismiss-keyboard-pressable';
import { Spacing, UIColors } from '@/constants/theme';
import { ResultsList } from '@/features/search/components/results-list';
import { SearchHeader } from '@/features/search/components/search-header';
import { SearchQueryHistory } from '@/features/search/components/search-query-history';
import { SearchQueryInput } from '@/features/search/components/search-query-input';
import { useSearchScreen } from '@/features/search/hooks/use-search-screen';
import { useTranslation } from '@/i18n/use-translation';

function SearchWarning({ warning }: { warning: string | undefined }) {
  if (!warning) {
    return null;
  }
  return (
    <View style={styles.searchWarning}>
      <ThemedText type="small" style={styles.searchWarningText}>
        {warning}
      </ThemedText>
    </View>
  );
}

export function SearchScreen() {
  const { t } = useTranslation();
  const screen = useSearchScreen();

  return (
    <ScreenScrollLayout
      contentContainerStyle={styles.scrollContent}
      keyboardShouldPersistTaps="handled"
      header={<SearchHeader matchingCount={screen.filteredNotes.length} hasQuery={screen.hasQuery} />}>
      <ThemedView style={styles.container}>
        <DismissKeyboardPressable style={styles.content} onPress={() => screen.setFocusedNoteId(null)}>
          <ThemedText type="smallBold">{t('search.lookForInspiration')}</ThemedText>
          <SearchQueryInput
            query={screen.query}
            setQuery={screen.setQuery}
            historyHydrated={screen.historyHydrated}
            canSaveCurrentQuery={screen.canSaveCurrentQuery}
            normalizedQuery={screen.normalizedQuery}
          />
          <SearchWarning warning={screen.warnings[0]} />
          {screen.historyHydrated ? (
            <SearchQueryHistory
              recentQueries={screen.recentQueries}
              setQuery={screen.setQuery}
              afterWarning={screen.warnings.length > 0}
            />
          ) : null}
          <ThemedText type="smallBold" style={styles.resultsListHeading}>
            {screen.hasQuery ? t('search.matchingNotes') : t('home.recentNotes')}
          </ThemedText>
          <ResultsList
            notes={screen.filteredNotes}
            variant={screen.hasQuery ? 'matching' : 'recent'}
            displayMode={screen.listDisplayMode}
            paginationResetKey={screen.hasQuery ? `q:${screen.query}` : 'recent'}
            focusedNoteId={screen.focusedNoteId}
            onPressNote={screen.openNote}
          />
        </DismissKeyboardPressable>
      </ThemedView>
    </ScreenScrollLayout>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    paddingBottom: Spacing.three,
  },
  container: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'stretch',
  },
  content: {
    width: '100%',
    maxWidth: 480,
    gap: Spacing.two,
    alignSelf: 'center',
    paddingHorizontal: Spacing.three,
    marginTop: Spacing.one + 5,
  },
  searchWarning: {
    borderRadius: 12,
    backgroundColor: UIColors.feedback.error,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
  },
  searchWarningText: {
    color: UIColors.neutral.white,
  },
  resultsListHeading: {
    marginTop: Spacing.two,
  },
});
