import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing, UIColors } from '@/constants/theme';
import type { RecentNote } from '@/features/home/store/recent-notes-store';
import { useColorScheme } from '@/hooks/use-color-scheme';

type ResultsListProps = {
  notes: RecentNote[];
  variant: 'matching' | 'recent';
};

export function ResultsList({ notes, variant }: ResultsListProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const isMatching = variant === 'matching';
  const cardPalette = isMatching
    ? UIColors.noteCards.matching
    : isDark
      ? UIColors.noteCards.recent.dark
      : UIColors.noteCards.recent.light;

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
        <Pressable
          key={note.id}
          style={({ pressed }) => [
            styles.item,
            {
              backgroundColor: pressed ? cardPalette.backgroundPressed : cardPalette.background,
              borderColor: cardPalette.band,
            },
          ]}>
          <View style={[styles.artistBand, { backgroundColor: cardPalette.band }]}>
            <View style={styles.infoRowBand}>
              <ThemedText type="small" style={[styles.labelCell, { color: cardPalette.artistText }]}>
                Artist:
              </ThemedText>
              <ThemedText
                type="small"
                style={[styles.valueCell, styles.artistLine, { color: cardPalette.artistText }]}>
                {note.artist}
              </ThemedText>
            </View>
          </View>
          <View style={styles.infoRow}>
            <ThemedText type="small" style={[styles.labelCell, { color: cardPalette.labelText }]}>
              Album:
            </ThemedText>
            <ThemedText type="small" style={[styles.valueCell, styles.valueStrong, { color: cardPalette.valueText }]}>
              {note.album}
            </ThemedText>
          </View>
          <View style={styles.infoRow}>
            <ThemedText type="small" style={[styles.labelCell, { color: cardPalette.labelText }]}>
              Title:
            </ThemedText>
            <ThemedText type="small" style={[styles.valueCell, styles.valueStrong, { color: cardPalette.valueText }]}>
              {note.noteTitle}
            </ThemedText>
          </View>
          <View style={styles.infoRow}>
            <ThemedText type="small" style={[styles.labelCell, { color: cardPalette.labelText }]}>
              Genre:
            </ThemedText>
            <ThemedText type="small" style={[styles.valueCell, styles.valueStrong, { color: cardPalette.valueText }]}>
              {note.genre}
            </ThemedText>
          </View>
          <ThemedText type="small" themeColor="textSecondary" style={styles.createdAt}>
            Note created on {formatCreatedAt(note.createdAt)}
          </ThemedText>
        </Pressable>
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
  },
  labelCell: {
    width: 50,
  },
  valueCell: {
    flex: 1,
  },
  createdAt: {
    fontStyle: 'italic',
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
