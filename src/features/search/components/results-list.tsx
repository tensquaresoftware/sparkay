import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors, Spacing, UIColors } from '@/constants/theme';
import type { RecentNote } from '@/features/home/store/recent-notes-store';
import { toggleFavoriteNote, useFavoriteNoteIds } from '@/features/notes/store/favorite-notes-store';
import { useColorScheme } from '@/hooks/use-color-scheme';

type ResultsListProps = {
  notes: RecentNote[];
  variant: 'matching' | 'recent';
  onPressNote?: (note: RecentNote) => void;
  focusedNoteId?: string | null;
};

export function ResultsList({ notes, variant, onPressNote, focusedNoteId }: ResultsListProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const isMatching = variant === 'matching';
  const favoriteNoteIds = useFavoriteNoteIds();
  const cardPalette = isMatching
    ? UIColors.noteCards.matching
    : colorScheme === 'dark'
      ? UIColors.noteCards.recent.dark
      : UIColors.noteCards.recent.light;

  const favoriteButtonBackgroundColor = isMatching
    ? 'rgba(0,0,0,0.16)'
    : isDark
      ? 'rgba(0,0,0,0.26)'
      : '#2F3339';

  function getFavoriteIconColor(isFavorite: boolean) {
    if (isMatching) {
      return isFavorite ? UIColors.neutral.white : '#F07A2A';
    }
    if (isDark) {
      return isFavorite ? UIColors.brand.primary : Colors.dark.textSecondary;
    }
    return isFavorite ? UIColors.brand.primary : Colors.dark.textSecondary;
  }

  if (notes.length === 0) {
    return (
      <ThemedView type="backgroundElement" style={styles.emptyCard}>
        <ThemedText type="smallBold">No result found</ThemedText>
        <ThemedText type="small">Try one of these:</ThemedText>
        <ThemedText type="small">• remove one required `+word`</ThemedText>
        <ThemedText type="small">• remove one excluded `-word`</ThemedText>
        <ThemedText type="small">• try a broader word</ThemedText>
      </ThemedView>
    );
  }

  return (
    <View style={styles.list}>
      {notes.map((note) => (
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
                    <View style={[styles.originMarker, { backgroundColor: favoriteButtonBackgroundColor }]}>
                      <Ionicons name="hand-left" size={13} color={UIColors.neutral.white} style={styles.originHandIcon} />
                    </View>
                  ) : null}
                  <Pressable
                    hitSlop={8}
                    style={[styles.favoriteButton, { backgroundColor: favoriteButtonBackgroundColor }]}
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
              <ThemedText type="small" style={[styles.valueCell, styles.valueStrong, { color: cardPalette.valueText }]}>
                {note.album}
              </ThemedText>
            </View>
            <View style={styles.infoRow}>
              <ThemedText type="small" style={[styles.labelCell, { color: cardPalette.labelText }]}>
                Title
              </ThemedText>
              <ThemedText type="small" style={[styles.valueCell, styles.valueStrong, { color: cardPalette.valueText }]}>
                {note.noteTitle}
              </ThemedText>
            </View>
            <View style={styles.infoRow}>
              <ThemedText type="small" style={[styles.labelCell, { color: cardPalette.labelText }]}>
                Genre
              </ThemedText>
              <ThemedText type="small" style={[styles.valueCell, styles.valueStrong, { color: cardPalette.valueText }]}>
                {note.genre}
              </ThemedText>
            </View>
            <ThemedText type="small" style={styles.createdAt}>
              Note created on {formatCreatedAt(note.createdAt)}
            </ThemedText>
          </Pressable>
        </View>
      ))}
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
    gap: Spacing.two,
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
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  originHandIcon: {
    marginLeft: 1,
  },
  favoriteButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(0,0,0,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: Spacing.two,
    gap: Spacing.one,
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
  },
  createdAt: {
    fontStyle: 'italic',
    fontWeight: 400,
    fontSize: 11,
    marginTop: 2,
    paddingHorizontal: Spacing.two,
    color: Colors.light.textSecondary,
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
