import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import type { RecentNote } from '@/features/home/store/recent-notes-store';

type ResultsListProps = {
  notes: RecentNote[];
  variant: 'matching' | 'recent';
};

export function ResultsList({ notes, variant }: ResultsListProps) {
  const isMatching = variant === 'matching';
  const primaryAccent = isMatching ? '#FF6600' : '#000000';
  const secondaryAccent = isMatching ? '#FFE8D6' : '#F0F0F3';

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
              backgroundColor: pressed ? '#FFD8B8' : secondaryAccent,
              borderColor: primaryAccent,
            },
          ]}>
          <View style={[styles.artistBand, { backgroundColor: primaryAccent }]}>
            <ThemedText type="small" style={styles.artistLine}>
              Artist: {note.artist}
            </ThemedText>
          </View>
          <ThemedText type="small" style={styles.albumLine}>
            Album: <ThemedText type="small" style={styles.valueStrong}>{note.album}</ThemedText>
          </ThemedText>
          <ThemedText type="small" style={styles.titleLine}>
            Title: <ThemedText type="small" style={styles.valueStrong}>{note.noteTitle}</ThemedText>
          </ThemedText>
          <ThemedText type="small" style={styles.bodyLine}>
            Genre: <ThemedText type="small" style={styles.valueStrong}>{note.genre}</ThemedText>
          </ThemedText>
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
  createdAt: {
    fontStyle: 'italic',
    marginTop: 2,
    paddingHorizontal: Spacing.two,
  },
  artistLine: {
    fontWeight: 700,
    color: '#FFFFFF',
  },
  albumLine: {
    color: '#000000',
    paddingHorizontal: Spacing.two,
  },
  titleLine: {
    color: '#000000',
    paddingHorizontal: Spacing.two,
  },
  bodyLine: {
    paddingHorizontal: Spacing.two,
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
