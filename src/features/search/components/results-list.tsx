import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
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
  const primaryAccent = isMatching ? '#FF6600' : isDark ? '#F2F3F5' : '#000000';
  const secondaryAccent = isMatching ? '#FFE8D6' : isDark ? '#2B2D31' : '#F0F0F3';
  const pressedBackground = isMatching ? '#FFD8B8' : isDark ? '#3A3D43' : '#E0E1E6';
  const labelTextColor = isMatching ? '#000000' : isDark ? '#F2F3F5' : '#000000';
  const valueTextColor = isMatching ? '#000000' : isDark ? '#FFFFFF' : '#000000';
  const artistTextColor = isMatching ? '#FFFFFF' : isDark ? '#000000' : '#FFFFFF';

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
              backgroundColor: pressed ? pressedBackground : secondaryAccent,
              borderColor: primaryAccent,
            },
          ]}>
          <View style={[styles.artistBand, { backgroundColor: primaryAccent }]}>
            <ThemedText type="small" style={[styles.artistLine, { color: artistTextColor }]}>
              Artist: {note.artist}
            </ThemedText>
          </View>
          <ThemedText type="small" style={[styles.albumLine, { color: labelTextColor }]}>
            Album:{' '}
            <ThemedText type="small" style={[styles.valueStrong, { color: valueTextColor }]}>
              {note.album}
            </ThemedText>
          </ThemedText>
          <ThemedText type="small" style={[styles.titleLine, { color: labelTextColor }]}>
            Title:{' '}
            <ThemedText type="small" style={[styles.valueStrong, { color: valueTextColor }]}>
              {note.noteTitle}
            </ThemedText>
          </ThemedText>
          <ThemedText type="small" style={[styles.bodyLine, { color: labelTextColor }]}>
            Genre:{' '}
            <ThemedText type="small" style={[styles.valueStrong, { color: valueTextColor }]}>
              {note.genre}
            </ThemedText>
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
  },
  albumLine: {
    paddingHorizontal: Spacing.two,
  },
  titleLine: {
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
