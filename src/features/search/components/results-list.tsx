import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useEffect, useMemo, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing, UIColors } from '@/constants/theme';
import { useMainColor, useMatchingNoteCardColors } from '@/hooks/use-main-color';
import type { RecentNote } from '@/features/home/store/recent-notes-store';
import { toggleFavoriteNote, useFavoriteNoteIds } from '@/features/notes/store/favorite-notes-store';
import { PaginationControls } from '@/features/search/components/pagination-controls';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { ListDisplayMode } from '@/features/search/store/list-display-mode-store';
import { formatListDateCaption } from '@/i18n/utils/format-list-date-caption';
import { useTranslation } from '@/i18n/use-translation';
import { APP_ROUTES } from '@/shared/constants/app-routes';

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
const INITIAL_INFINITE_RENDER_LIMIT = 120;
const INFINITE_RENDER_INCREMENT = 120;

export function ResultsList({
  notes,
  variant,
  displayMode = 'infinite',
  paginationResetKey,
  onPressNote,
  focusedNoteId,
}: ResultsListProps) {
  const { t, locale } = useTranslation();
  const renderStartedAt = Date.now();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const isMatching = variant === 'matching';
  const mainColor = useMainColor();
  const matchingCardColors = useMatchingNoteCardColors();
  const favoriteNoteIds = useFavoriteNoteIds();
  const [currentPage, setCurrentPage] = useState(1);
  const [infiniteRenderLimit, setInfiniteRenderLimit] = useState(INITIAL_INFINITE_RENDER_LIMIT);
  const cardPalette = isMatching
    ? matchingCardColors
    : colorScheme === 'dark'
      ? UIColors.noteCards.recent.dark
      : UIColors.noteCards.recent.light;

  function getFavoriteIconColor(isFavorite: boolean) {
    if (isMatching) {
      return isFavorite ? UIColors.neutral.white : mainColor.mainColorSubdued;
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

  useEffect(() => {
    if (displayMode !== 'pagination') {
      setInfiniteRenderLimit(Math.min(INITIAL_INFINITE_RENDER_LIMIT, notes.length));
    }
  }, [displayMode, notes.length, paginationResetKey]);

  const displayedNotes = useMemo(() => {
    if (displayMode !== 'pagination') {
      return notes.slice(0, infiniteRenderLimit);
    }
    const start = (currentPage - 1) * PAGINATION_PAGE_SIZE;
    return notes.slice(start, start + PAGINATION_PAGE_SIZE);
  }, [currentPage, displayMode, infiniteRenderLimit, notes]);
  const isInfiniteListTruncated = displayMode !== 'pagination' && notes.length > infiniteRenderLimit;
  const remainingInfiniteNotes = Math.max(0, notes.length - infiniteRenderLimit);

  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' && notes.length >= 1000) {
      console.info(
        `[SearchPerf] ResultsList ${displayMode} committed ${displayedNotes.length}/${notes.length} notes in ${
          Date.now() - renderStartedAt
        }ms`
      );
    }
  }, [displayMode, displayedNotes.length, notes.length, renderStartedAt]);

  if (notes.length === 0) {
    return <ResultsListEmptyState variant={variant} t={t} />;
  }

  return (
    <View style={styles.list}>
      {isInfiniteListTruncated ? (
        <ThemedView type="backgroundElement" style={styles.truncatedInfoCard}>
          <ThemedText type="small">
            {t('search.list.truncated', { shown: infiniteRenderLimit, total: notes.length })}
          </ThemedText>
        </ThemedView>
      ) : null}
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
                    {t('search.list.artist')}
                  </ThemedText>
                  <ThemedText
                    type="small"
                    numberOfLines={1}
                    ellipsizeMode="tail"
                    style={[styles.valueCell, styles.artistLine, { color: cardPalette.artistText }]}>
                    {note.artist.trim() ? note.artist : t('common.emDash')}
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
                {t('search.list.album')}
              </ThemedText>
              <ThemedText
                type="small"
                numberOfLines={1}
                ellipsizeMode="tail"
                style={[styles.valueCell, styles.valueStrong, { color: cardPalette.valueText }]}>
                {note.album.trim() ? note.album : t('common.emDash')}
              </ThemedText>
            </View>
            <View style={styles.infoRow}>
              <ThemedText type="small" style={[styles.labelCell, { color: cardPalette.labelText }]}>
                {t('search.list.title')}
              </ThemedText>
              <ThemedText
                type="small"
                numberOfLines={1}
                ellipsizeMode="tail"
                style={[styles.valueCell, styles.valueStrong, { color: cardPalette.valueText }]}>
                {note.noteTitle.trim() ? note.noteTitle : t('common.emDash')}
              </ThemedText>
            </View>
            <View style={styles.infoRow}>
              <ThemedText type="small" style={[styles.labelCell, { color: cardPalette.labelText }]}>
                {t('search.list.genre')}
              </ThemedText>
              <ThemedText
                type="small"
                numberOfLines={1}
                ellipsizeMode="tail"
                style={[styles.valueCell, styles.valueStrong, { color: cardPalette.valueText }]}>
                {note.genre.trim() ? note.genre : t('common.emDash')}
              </ThemedText>
            </View>
            <ThemedText
              type="small"
              themeColor={isMatching ? undefined : 'textSecondary'}
              style={[
                styles.createdAt,
                isMatching ? { color: cardPalette.captionText } : null,
              ]}>
              {formatListDateCaption(note.createdAt, note.updatedAt, t, locale)}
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
      {isInfiniteListTruncated ? (
        <Pressable
          accessibilityRole="button"
          onPress={() =>
            setInfiniteRenderLimit((limit) =>
              Math.min(notes.length, limit + INFINITE_RENDER_INCREMENT)
            )
          }
          style={({ pressed }) => [
            styles.loadMoreButton,
            { backgroundColor: mainColor.mainColor, opacity: pressed ? 0.82 : 1 },
          ]}>
          <ThemedText type="smallBold" style={styles.loadMoreButtonText}>
            {t('search.list.loadMore', {
              count: Math.min(INFINITE_RENDER_INCREMENT, remainingInfiniteNotes),
            })}
          </ThemedText>
        </Pressable>
      ) : null}
    </View>
  );
}

function ResultsListEmptyState({
  variant,
  t,
}: {
  variant: ResultsListProps['variant'];
  t: ReturnType<typeof useTranslation>['t'];
}) {
  const router = useRouter();
  const mainColor = useMainColor();

  if (variant === 'recent') {
    return (
      <ThemedView type="backgroundElement" style={styles.emptyCard}>
        <ThemedText type="smallBold">{t('search.list.emptyRecentTitle')}</ThemedText>
        <ThemedText type="small">{t('search.list.emptyRecentBody')}</ThemedText>
      </ThemedView>
    );
  }

  return (
    <ThemedView type="backgroundElement" style={styles.emptyCard}>
      <ThemedText type="smallBold">{t('search.empty.title')}</ThemedText>
      <ThemedText type="small">{t('search.empty.tryThese')}</ThemedText>
      <ThemedText type="small">{t('search.empty.tipRemoveRequired')}</ThemedText>
      <ThemedText type="small">{t('search.empty.tipRemoveExcluded')}</ThemedText>
      <ThemedText type="small">{t('search.empty.tipBroader')}</ThemedText>
      <ThemedText type="small">{t('search.empty.tipRelaxFilter')}</ThemedText>
      <ThemedText type="small">{t('search.empty.tipRemoveRequiredFilter')}</ThemedText>
      <ThemedText type="small">{t('search.empty.tipSingleKeyword')}</ThemedText>
      <ThemedText type="small">{t('search.empty.tipKeywordFragment')}</ThemedText>
      <View style={styles.emptyTipHelpRow}>
        <ThemedText type="small" style={styles.emptyTipHelpText}>
          {t('search.empty.tipSearchHelp')}
        </ThemedText>
        <Pressable
          onPress={() =>
            router.push({
              pathname: '/help',
              params: { section: 'search', showBack: '1', returnTo: APP_ROUTES.search },
            })
          }
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={t('search.openHelp')}
          style={({ pressed }) => [
            styles.emptyTipHelpButton,
            {
              backgroundColor: pressed ? mainColor.mainColorPressed : mainColor.mainColor,
            },
          ]}>
          <Ionicons
            name="help"
            size={16}
            color={UIColors.neutral.white}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
          />
        </Pressable>
      </View>
    </ThemedView>
  );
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
  emptyTipHelpRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
  },
  emptyTipHelpText: {
    flex: 1,
    flexShrink: 1,
  },
  emptyTipHelpButton: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  truncatedInfoCard: {
    borderRadius: 12,
    padding: Spacing.two,
  },
  loadMoreButton: {
    alignItems: 'center',
    borderRadius: 12,
    padding: Spacing.two,
  },
  loadMoreButtonText: {
    color: UIColors.neutral.white,
  },
});
