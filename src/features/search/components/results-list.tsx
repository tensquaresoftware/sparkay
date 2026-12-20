import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing, UIColors } from '@/constants/theme';
import { useMainColor, useMatchingNoteCardColors } from '@/hooks/use-main-color';
import type { RecentNote } from '@/features/home/store/recent-notes-store';
import { useFavoriteNoteIds } from '@/features/notes/store/favorite-notes-store';
import { PaginationControls } from '@/features/search/components/pagination-controls';
import { ResultsListEmptyState } from '@/features/search/components/results-list-empty-state';
import {
  ResultsNoteCard,
  type ResultsNoteCardPalette,
} from '@/features/search/components/results-note-card';
import { useResultsList, INFINITE_RENDER_INCREMENT } from '@/features/search/hooks/use-results-list';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { ListDisplayMode } from '@/features/search/store/list-display-mode-store';
import { useTranslation } from '@/i18n/use-translation';

type ResultsListProps = {
  notes: RecentNote[];
  variant: 'matching' | 'recent';
  displayMode?: ListDisplayMode;
  paginationResetKey?: string;
  onPressNote?: (note: RecentNote) => void;
  focusedNoteId?: string | null;
};

function resultsCardPalette(
  isMatching: boolean,
  isDark: boolean,
  matchingCardColors: ResultsNoteCardPalette,
): ResultsNoteCardPalette {
  if (isMatching) {
    return matchingCardColors;
  }
  return isDark ? UIColors.noteCards.recent.dark : UIColors.noteCards.recent.light;
}

function favoriteIconColor(
  isMatching: boolean,
  isDark: boolean,
  isFavorite: boolean,
  mainColorSubdued: string,
) {
  if (isMatching) {
    return isFavorite ? UIColors.neutral.white : mainColorSubdued;
  }
  if (isDark) {
    return isFavorite ? UIColors.neutral.white : UIColors.icon.inactiveOnRecentDarkBar;
  }
  return isFavorite ? UIColors.neutral.white : UIColors.icon.inactiveOnRecentLightBar;
}

function ResultsTruncatedNotice({
  visible,
  shown,
  total,
}: {
  visible: boolean;
  shown: number;
  total: number;
}) {
  const { t } = useTranslation();
  if (!visible) {
    return null;
  }
  return (
    <ThemedView type="backgroundElement" style={styles.truncatedInfoCard}>
      <ThemedText type="small">{t('search.list.truncated', { shown, total })}</ThemedText>
    </ThemedView>
  );
}

function ResultsLoadMoreButton({
  remaining,
  onPress,
}: {
  remaining: number;
  onPress: () => void;
}) {
  const { t } = useTranslation();
  const mainColor = useMainColor();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.loadMoreButton,
        { backgroundColor: mainColor.mainColor, opacity: pressed ? 0.82 : 1 },
      ]}>
      <ThemedText type="smallBold" style={styles.loadMoreButtonText}>
        {t('search.list.loadMore', {
          count: Math.min(INFINITE_RENDER_INCREMENT, remaining),
        })}
      </ThemedText>
    </Pressable>
  );
}

type ResultsListCardsProps = {
  notes: RecentNote[];
  isMatching: boolean;
  isDark: boolean;
  favoriteNoteIds: Set<string>;
  focusedNoteId?: string | null;
  cardPalette: ResultsNoteCardPalette;
  artistRowBand: string;
  titleRowBand: string;
  mainColorSubdued: string;
  locale: ReturnType<typeof useTranslation>['locale'];
  onPressNote?: (note: RecentNote) => void;
};

function ResultsListCards({
  notes,
  isMatching,
  isDark,
  favoriteNoteIds,
  focusedNoteId,
  cardPalette,
  artistRowBand,
  titleRowBand,
  mainColorSubdued,
  locale,
  onPressNote,
}: ResultsListCardsProps) {
  return (
    <>
      {notes.map((note) => (
        <ResultsNoteCard
          key={note.id}
          note={note}
          isMatching={isMatching}
          isFavorite={favoriteNoteIds.has(note.id)}
          isFocused={note.id === focusedNoteId}
          cardPalette={cardPalette}
          artistRowBand={artistRowBand}
          titleRowBand={titleRowBand}
          favoriteIconColor={favoriteIconColor(
            isMatching,
            isDark,
            favoriteNoteIds.has(note.id),
            mainColorSubdued,
          )}
          locale={locale}
          onPressNote={onPressNote}
        />
      ))}
    </>
  );
}

function ResultsListFooter({
  displayMode,
  currentPage,
  totalPages,
  onChangePage,
  showLoadMore,
  remaining,
  onLoadMore,
}: {
  displayMode: ListDisplayMode;
  currentPage: number;
  totalPages: number;
  onChangePage: (page: number) => void;
  showLoadMore: boolean;
  remaining: number;
  onLoadMore: () => void;
}) {
  return (
    <>
      {displayMode === 'pagination' ? (
        <PaginationControls currentPage={currentPage} totalPages={totalPages} onChangePage={onChangePage} />
      ) : null}
      {showLoadMore ? <ResultsLoadMoreButton remaining={remaining} onPress={onLoadMore} /> : null}
    </>
  );
}

export function ResultsList(props: ResultsListProps) {
  const displayMode = props.displayMode ?? 'infinite';
  const { locale } = useTranslation();
  const colorScheme = useColorScheme();
  const isMatching = props.variant === 'matching';
  const mainColor = useMainColor();
  const matchingCardColors = useMatchingNoteCardColors();
  const favoriteNoteIds = useFavoriteNoteIds();
  const list = useResultsList(props.notes, displayMode, props.paginationResetKey);
  const cardPalette = resultsCardPalette(isMatching, colorScheme === 'dark', matchingCardColors);

  if (props.notes.length === 0) {
    return <ResultsListEmptyState variant={props.variant} />;
  }

  return (
    <View style={styles.list}>
      <ResultsTruncatedNotice visible={list.isInfiniteListTruncated} shown={list.infiniteRenderLimit} total={props.notes.length} />
      <ResultsListCards
        notes={list.displayedNotes}
        isMatching={isMatching}
        isDark={colorScheme === 'dark'}
        favoriteNoteIds={favoriteNoteIds}
        focusedNoteId={props.focusedNoteId}
        cardPalette={cardPalette}
        artistRowBand={isMatching ? cardPalette.bandTitle : cardPalette.bandArtist}
        titleRowBand={isMatching ? cardPalette.bandArtist : cardPalette.bandTitle}
        mainColorSubdued={mainColor.mainColorSubdued}
        locale={locale}
        onPressNote={props.onPressNote}
      />
      <ResultsListFooter
        displayMode={displayMode}
        currentPage={list.currentPage}
        totalPages={list.totalPages}
        onChangePage={(page) => list.setCurrentPage(page)}
        showLoadMore={list.isInfiniteListTruncated}
        remaining={list.remainingInfiniteNotes}
        onLoadMore={list.loadMore}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: Spacing.three },
  truncatedInfoCard: { borderRadius: 12, padding: Spacing.two },
  loadMoreButton: { alignItems: 'center', borderRadius: 12, padding: Spacing.two },
  loadMoreButtonText: { color: UIColors.neutral.white },
});
