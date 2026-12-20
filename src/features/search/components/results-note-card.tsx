import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { ThemedText } from '@/components/themed-text';
import { Spacing, UIColors } from '@/constants/theme';
import type { RecentNote } from '@/features/home/store/recent-notes-store';
import { toggleFavoriteNote } from '@/features/notes/store/favorite-notes-store';
import { formatListDateCaption } from '@/i18n/utils/format-list-date-caption';
import { useTranslation } from '@/i18n/use-translation';
import type { AppLocale } from '@/i18n/types';

const DESCRIPTION_LINE_HEIGHT = 20;
const DESCRIPTION_LINES = 3;

function formatCompactBandLine(value: string, emptyLabel: string): string {
  return value.trim() ? value.trim() : emptyLabel;
}

export type ResultsNoteCardPalette = {
  band: string;
  bandTitle: string;
  bandArtist: string;
  background: string;
  backgroundPressed: string;
  valueText: string;
  artistText: string;
  captionText?: string;
};

type ResultsNoteCardProps = {
  note: RecentNote;
  isMatching: boolean;
  isFavorite: boolean;
  isFocused: boolean;
  cardPalette: ResultsNoteCardPalette;
  artistRowBand: string;
  titleRowBand: string;
  favoriteIconColor: string;
  locale: AppLocale;
  onPressNote?: (note: RecentNote) => void;
};

function ResultsNoteCardBandLines({
  note,
  cardPalette,
  artistRowBand,
  titleRowBand,
}: Pick<ResultsNoteCardProps, 'note' | 'cardPalette' | 'artistRowBand' | 'titleRowBand'>) {
  const { t } = useTranslation();
  return (
    <View style={styles.titleBandLines}>
      <View style={[styles.titleBandRow, { backgroundColor: artistRowBand }]}>
        <ThemedText
          type="smallBold"
          numberOfLines={1}
          ellipsizeMode="tail"
          style={{ color: cardPalette.artistText }}>
          {formatCompactBandLine(note.artist, t('common.emDash'))}
        </ThemedText>
      </View>
      <View style={[styles.titleBandRow, { backgroundColor: titleRowBand }]}>
        <ThemedText
          type="small"
          numberOfLines={1}
          ellipsizeMode="tail"
          style={[styles.titleBandTrack, { color: cardPalette.artistText }]}>
          {formatCompactBandLine(note.noteTitle, t('common.emDash'))}
        </ThemedText>
      </View>
    </View>
  );
}

function ResultsNoteCardBandActions({
  noteId,
  isFocused,
  artistRowBand,
  titleRowBand,
  favoriteIconColor,
}: {
  noteId: string;
  isFocused: boolean;
  artistRowBand: string;
  titleRowBand: string;
  favoriteIconColor: string;
}) {
  return (
    <View style={styles.bandActionsColumn}>
      <View style={[styles.bandActionsSlot, { backgroundColor: artistRowBand }]}>
        <Pressable
          hitSlop={8}
          style={styles.favoriteButton}
          onPress={(event) => {
            event.stopPropagation();
            toggleFavoriteNote(noteId);
          }}>
          <Ionicons name="heart" size={14} color={favoriteIconColor} />
        </Pressable>
      </View>
      <View style={[styles.bandActionsSlot, { backgroundColor: titleRowBand }]}>
        {isFocused ? (
          <Ionicons name="hand-left" size={13} color={UIColors.neutral.white} style={styles.focusedNoteHandIcon} />
        ) : null}
      </View>
    </View>
  );
}

function ResultsNoteCardBand({
  note,
  isFocused,
  cardPalette,
  artistRowBand,
  titleRowBand,
  favoriteIconColor,
}: Omit<ResultsNoteCardProps, 'isMatching' | 'locale' | 'onPressNote' | 'isFavorite'>) {
  return (
    <View style={styles.titleBand}>
      <View style={styles.titleBandContent}>
        <ResultsNoteCardBandLines
          note={note}
          cardPalette={cardPalette}
          artistRowBand={artistRowBand}
          titleRowBand={titleRowBand}
        />
        <ResultsNoteCardBandActions
          noteId={note.id}
          isFocused={isFocused}
          artistRowBand={artistRowBand}
          titleRowBand={titleRowBand}
          favoriteIconColor={favoriteIconColor}
        />
      </View>
    </View>
  );
}

function ResultsNoteCardBody({
  note,
  isMatching,
  cardPalette,
  locale,
}: Pick<ResultsNoteCardProps, 'note' | 'isMatching' | 'cardPalette' | 'locale'>) {
  const { t } = useTranslation();
  return (
    <>
      <ThemedText
        type="small"
        numberOfLines={DESCRIPTION_LINES}
        ellipsizeMode="tail"
        style={[
          styles.description,
          {
            color: cardPalette.valueText,
            lineHeight: DESCRIPTION_LINE_HEIGHT,
            minHeight: DESCRIPTION_LINE_HEIGHT * DESCRIPTION_LINES,
          },
        ]}>
        {note.description.trim()}
      </ThemedText>
      <ThemedText
        type="small"
        themeColor={isMatching ? undefined : 'textSecondary'}
        style={[
          styles.createdAt,
          isMatching && cardPalette.captionText ? { color: cardPalette.captionText } : null,
        ]}>
        {formatListDateCaption(note.createdAt, note.updatedAt, t, locale)}
      </ThemedText>
    </>
  );
}

export function ResultsNoteCard(props: ResultsNoteCardProps) {
  return (
    <View style={styles.itemWrapper}>
      <Pressable
        onPress={props.onPressNote ? () => props.onPressNote?.(props.note) : undefined}
        style={({ pressed }) => [
          styles.item,
          {
            backgroundColor: pressed ? props.cardPalette.backgroundPressed : props.cardPalette.background,
            borderColor: props.cardPalette.band,
          },
        ]}>
        <ResultsNoteCardBand
          note={props.note}
          isFocused={props.isFocused}
          cardPalette={props.cardPalette}
          artistRowBand={props.artistRowBand}
          titleRowBand={props.titleRowBand}
          favoriteIconColor={props.favoriteIconColor}
        />
        <ResultsNoteCardBody
          note={props.note}
          isMatching={props.isMatching}
          cardPalette={props.cardPalette}
          locale={props.locale}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  itemWrapper: { position: 'relative', overflow: 'visible' },
  item: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
    paddingBottom: Spacing.two,
  },
  titleBand: { minHeight: 52, overflow: 'hidden' },
  titleBandContent: { flexDirection: 'row', alignItems: 'stretch' },
  titleBandLines: { flex: 1, minWidth: 0 },
  titleBandRow: {
    flex: 1,
    minHeight: 26,
    paddingHorizontal: Spacing.two,
    paddingVertical: 4,
    justifyContent: 'center',
  },
  titleBandTrack: { fontWeight: '400' },
  titleBandArtist: {},
  bandActionsColumn: { flexDirection: 'column', flexShrink: 0 },
  bandActionsSlot: {
    flex: 1,
    alignItems: 'flex-end',
    justifyContent: 'center',
    paddingHorizontal: Spacing.two,
    minHeight: 26,
  },
  favoriteButton: { paddingHorizontal: 1, alignItems: 'center', justifyContent: 'center' },
  focusedNoteHandIcon: { marginRight: 1 },
  description: {
    paddingHorizontal: Spacing.two,
    paddingTop: Spacing.two,
    paddingBottom: Spacing.one,
  },
  createdAt: {
    fontStyle: 'italic',
    fontWeight: 400,
    fontSize: 11,
    paddingHorizontal: Spacing.two,
  },
});
