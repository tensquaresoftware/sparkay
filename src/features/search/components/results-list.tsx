import { Pressable, StyleSheet, View } from 'react-native';
import { useEffect, useMemo, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors, Spacing, UIColors } from '@/constants/theme';
import type { RecentNote } from '@/features/home/store/recent-notes-store';
import { toggleFavoriteNote, useFavoriteNoteIds } from '@/features/notes/store/favorite-notes-store';
import { PaginationControls } from '@/features/search/components/pagination-controls';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { ListDisplayMode } from '@/features/search/store/list-display-mode-store';

type ResultsListProps = {
  notes: RecentNote[];
  variant: 'matching' | 'recent';
  displayMode?: ListDisplayMode;
  /** When this value changes (e.g. search query), pagination resets to page 1. Omit on Home if only the list mutates. */
  paginationResetKey?: string;
  onPressNote?: (note: RecentNote) => void;
  focusedNoteId?: string | null;
};

const PAGINATION_PAGE_SIZE = 3;

export function ResultsList({
  notes,
  variant,
  displayMode = 'infinite',
  paginationResetKey,
  onPressNote,
  focusedNoteId,
}: ResultsListProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const isMatching = variant === 'matching';
  const favoriteNoteIds = useFavoriteNoteIds();
  const [currentPage, setCurrentPage] = useState(1);
  const cardPalette = isMatching
    ? UIColors.noteCards.matching
    : colorScheme === 'dark'
      ? UIColors.noteCards.recent.dark
      : UIColors.noteCards.recent.light;

  function getFavoriteIconColor(isFavorite: boolean) {
    if (isMatching) {
      return isFavorite ? UIColors.neutral.white : UIColors.icon.inactiveOnOrangeBar;
    }
    if (isDark) {
      return isFavorite ? UIColors.neutral.white : UIColors.icon.inactiveOnRecentDarkBar;
    }
    return isFavorite ? UIColors.neutral.white : UIColors.icon.inactiveOnRecentLightBar;
  }

  const totalPages = Math.max(1, Math.ceil(notes.length / PAGINATION_PAGE_SIZE));

  useEffect(() => {
    setCurrentPage(1);
  }, [displayMode, paginationResetKey]);

  useEffect(() => {
    if (notes.length === 0) {
      setCurrentPage(1);
      return;
    }
    setCurrentPage((page) => {
      if (page < 1) {
        return 1;
      }
      if (page > totalPages) {
        return totalPages;
      }
      return page;
    });
  }, [notes.length, totalPages]);

  const displayedNotes = useMemo(() => {
    if (displayMode !== 'pagination') {
      return notes;
    }
    const start = (currentPage - 1) * PAGINATION_PAGE_SIZE;
    return notes.slice(start, start + PAGINATION_PAGE_SIZE);
  }, [currentPage, displayMode, notes]);

  if (notes.length === 0) {
    return (
      <ThemedView type="backgroundElement" style={styles.emptyCard}>
        <ThemedText type="smallBold">No result found</ThemedText>
        <ThemedText type="small">Try one of these:</ThemedText>
        <ThemedText type="small">• Remove one required `+word`</ThemedText>
        <ThemedText type="small">• Remove one excluded `-word`</ThemedText>
        <ThemedText type="small">• Try a broader word</ThemedText>
      </ThemedView>
    );
  }

  return (
    <View style={styles.list}>
      {displayedNotes.map((note) => (
        <View
          key={note.id}
          style={styles.itemWrapper}>
          <Pressable
            onPress={onPressNote ? () => onPressNote(note) : undefined}
            style={({ pressed }) => [
              styles.item,
              {
                backgroundColor: pressed ? cardPalette.backgroundPressed : cardPalette.background,
                borderColor: cardPalette.band,
              },
            ]}>
            <View style={[styles.artistBand, { backgroundColor: cardPalette.band }]}>
              <View style={styles.artistBandContent}>
                <View style={styles.infoRowBand}>
                  <ThemedText type="small" style={[styles.labelCell, { color: cardPalette.artistText }]}>
                    Artist
                  </ThemedText>
                  <ThemedText
                    type="small"
                    numberOfLines={1}
                    ellipsizeMode="tail"
                    style={[styles.valueCell, styles.artistLine, { color: cardPalette.artistText }]}>
                    {note.artist}
                  </ThemedText>
                </View>
                <View style={styles.rightIcons}>
                  {note.id === focusedNoteId ? (
                    <View style={styles.originMarker}>
                      <Ionicons name="hand-left" size={13} color={UIColors.neutral.white} style={styles.originHandIcon} />
                    </View>
                  ) : null}
                  <Pressable
                    hitSlop={8}
                    style={styles.favoriteButton}
                    onPress={(event) => {
                      event.stopPropagation();
                      toggleFavoriteNote(note.id);
                    }}>
                    <Ionicons
                      name="heart"
                      size={14}
                      color={getFavoriteIconColor(favoriteNoteIds.has(note.id))}
                    />
                  </Pressable>
                </View>
              </View>
            </View>
            <View style={styles.infoRow}>
              <ThemedText type="small" style={[styles.labelCell, { color: cardPalette.labelText }]}>
                Album
              </ThemedText>
              <ThemedText
                type="small"
                numberOfLines={1}
                ellipsizeMode="tail"
                style={[styles.valueCell, styles.valueStrong, { color: cardPalette.valueText }]}>
                {note.album}
              </ThemedText>
            </View>
            <View style={styles.infoRow}>
              <ThemedText type="small" style={[styles.labelCell, { color: cardPalette.labelText }]}>
                Title
              </ThemedText>
              <ThemedText
                type="small"
                numberOfLines={1}
                ellipsizeMode="tail"
                style={[styles.valueCell, styles.valueStrong, { color: cardPalette.valueText }]}>
                {note.noteTitle}
              </ThemedText>
            </View>
            <View style={styles.infoRow}>
              <ThemedText type="small" style={[styles.labelCell, { color: cardPalette.labelText }]}>
                Genre
              </ThemedText>
              <ThemedText
                type="small"
                numberOfLines={1}
                ellipsizeMode="tail"
                style={[styles.valueCell, styles.valueStrong, { color: cardPalette.valueText }]}>
                {note.genre}
              </ThemedText>
            </View>
            <ThemedText
              type="small"
              style={[styles.createdAt, { color: Colors.light.textSecondary }]}>
              Note created on {formatCreatedAt(note.createdAt)}
            </ThemedText>
          </Pressable>
        </View>
      ))}
      {displayMode === 'pagination' ? (
        <PaginationControls
          currentPage={currentPage}
          totalPages={totalPages}
          onChangePage={(page) => setCurrentPage(page)}
        />
      ) : null}
    </View>
  );
}

function formatCreatedAt(timestamp: number) {
  return new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(timestamp));
}

const styles = StyleSheet.create({
  list: {
    gap: Spacing.three,
  },
  itemWrapper: {
    position: 'relative',
    overflow: 'visible',
  },
  item: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
    paddingBottom: Spacing.two,
    gap: 2,
  },
  artistBand: {
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
    marginBottom: Spacing.one,
  },
  artistBandContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.one,
  },
  rightIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 4,
    minWidth: 44,
    marginRight: -4,
  },
  originMarker: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  originHandIcon: {
    marginLeft: 1,
  },
  favoriteButton: {
    paddingHorizontal: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: Spacing.two,
    gap: Spacing.one,
    minWidth: 0,
  },
  infoRowBand: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.one,
    flex: 1,
    minWidth: 0,
  },
  labelCell: {
    width: 62,
  },
  valueCell: {
    flex: 1,
    minWidth: 0,
  },
  createdAt: {
    fontStyle: 'italic',
    fontWeight: 400,
    fontSize: 11,
    marginTop: 2,
    paddingHorizontal: Spacing.two,
  },
  artistLine: {
    fontWeight: 700,
  },
  valueStrong: {
    fontWeight: 700,
  },
  emptyCard: {
    borderRadius: 12,
    padding: Spacing.two,
    gap: 4,
  },
});
