import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors, UIColors } from '@/constants/theme';
import type { PersistedNote } from '@/data/db/notes-db';
import {
  CommentsLabeledValue,
  LabeledValue,
  LinkLabeledValue,
} from '@/features/notes/screens/note-detail-fields';
import { noteDetailStyles as styles } from '@/features/notes/screens/note-detail-styles';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useMainColor } from '@/hooks/use-main-color';
import { formatLocalNoteDateTime } from '@/shared/utils/format-note-date';
import { useTranslation } from '@/i18n/use-translation';

function formatValue(value: string, emptyLabel: string) {
  return value.trim() ? value : emptyLabel;
}

function NoteDetailAccentSection({
  title,
  children,
  fieldsBackground,
}: {
  title: string;
  children: ReactNode;
  fieldsBackground: string;
}) {
  const mainColor = useMainColor();
  return (
    <View style={[styles.sectionCard, styles.accentSectionCard, { borderColor: mainColor.mainColor }]}>
      <View style={[styles.sectionTitleBar, { backgroundColor: mainColor.mainColor }]}>
        <ThemedText type="smallBold" style={styles.sectionTitleBarText}>
          {title}
        </ThemedText>
      </View>
      <View style={[styles.accentFieldsPane, { backgroundColor: fieldsBackground }]}>{children}</View>
    </View>
  );
}

function NoteDetailTrackSection({ note }: { note: PersistedNote }) {
  const { t } = useTranslation();
  const mainColor = useMainColor();
  return (
    <NoteDetailAccentSection title={t('noteDetail.trackInfo')} fieldsBackground={mainColor.mainColorSurface}>
      <LabeledValue label={t('noteDetail.fields.artist')} value={note.artist} useLightThemeText />
      <LabeledValue label={t('noteDetail.fields.title')} value={note.title} useLightThemeText />
    </NoteDetailAccentSection>
  );
}

function NoteDetailEventSection({ note }: { note: PersistedNote }) {
  const { t } = useTranslation();
  const mainColor = useMainColor();
  return (
    <View style={[styles.sectionCard, styles.accentSectionCard, { borderColor: mainColor.mainColor }]}>
      <View style={[styles.sectionTitleBar, { backgroundColor: mainColor.mainColor }]}>
        <ThemedText type="smallBold" style={styles.sectionTitleBarText}>
          {t('noteDetail.musicalEvent')}
        </ThemedText>
      </View>
      <View style={[styles.accentPane, { backgroundColor: mainColor.mainColorSurface }]}>
        <ThemedText type="small" style={styles.accentPaneBodyText}>
          {note.description}
        </ThemedText>
      </View>
      <View style={[styles.accentFieldsPane, { backgroundColor: mainColor.mainColorSurfacePressed }]}>
        <LabeledValue label={t('noteDetail.fields.startTime')} value={note.startTime} useLightThemeText />
        <LabeledValue label={t('noteDetail.fields.endTime')} value={note.endTime} useLightThemeText />
      </View>
    </View>
  );
}

function NoteDetailOptionalSection({ note, empty }: { note: PersistedNote; empty: string }) {
  const { t } = useTranslation();
  const isDark = useColorScheme() === 'dark';
  const mainColor = useMainColor();
  const optionalSectionAccent = isDark ? UIColors.noteCards.recent.dark.band : UIColors.neutral.black;
  return (
    <ThemedView type="backgroundElement" style={[styles.sectionCard, { borderColor: optionalSectionAccent }]}>
      <View style={[styles.sectionTitleBar, { backgroundColor: optionalSectionAccent }]}>
        <ThemedText type="smallBold" style={styles.sectionTitleBarText}>
          {t('noteDetail.optionalDetails')}
        </ThemedText>
      </View>
      <LabeledValue label={t('noteDetail.fields.album')} value={formatValue(note.album, empty)} />
      <LabeledValue label={t('noteDetail.fields.genre')} value={formatValue(note.genre, empty)} />
      <LabeledValue label={t('noteDetail.fields.trackNumber')} value={formatValue(note.trackNumber, empty)} />
      <LabeledValue label={t('noteDetail.fields.duration')} value={formatValue(note.duration, empty)} />
      <LabeledValue label={t('noteDetail.fields.tempo')} value={formatValue(note.tempo, empty)} />
      <LabeledValue label={t('noteDetail.fields.label')} value={formatValue(note.label, empty)} />
      <LabeledValue label={t('noteDetail.fields.year')} value={formatValue(note.year, empty)} />
      <LabeledValue
        label={t('noteDetail.fields.compilation')}
        value={note.isCompilation ? t('common.yes') : t('common.no')}
      />
      <LabeledValue label={t('noteDetail.fields.mix')} value={note.isMix ? t('common.yes') : t('common.no')} />
      <LinkLabeledValue
        label={t('noteDetail.fields.webLink')}
        rawValue={note.webLink}
        formattedEmpty={empty}
        linkColor={mainColor.mainColor}
      />
      <CommentsLabeledValue
        label={t('noteDetail.fields.comments')}
        rawValue={note.comments}
        formattedEmpty={empty}
        pageBackgroundColor={isDark ? Colors.dark.background : Colors.light.background}
      />
    </ThemedView>
  );
}

function NoteDetailMetadataSection({ note, empty }: { note: PersistedNote; empty: string }) {
  const { t, locale } = useTranslation();
  const isDark = useColorScheme() === 'dark';
  const optionalSectionAccent = isDark ? UIColors.noteCards.recent.dark.band : UIColors.neutral.black;
  return (
    <ThemedView type="backgroundElement" style={[styles.sectionCard, { borderColor: optionalSectionAccent }]}>
      <View style={[styles.sectionTitleBar, { backgroundColor: optionalSectionAccent }]}>
        <ThemedText type="smallBold" style={styles.sectionTitleBarText}>
          {t('noteDetail.metadata')}
        </ThemedText>
      </View>
      <LabeledValue
        label={t('noteDetail.fields.createdOn')}
        value={formatLocalNoteDateTime(note.createdAt, locale)}
      />
      <LabeledValue
        label={t('noteDetail.fields.updatedOn')}
        value={note.updatedAt == null ? empty : formatLocalNoteDateTime(note.updatedAt, locale)}
      />
    </ThemedView>
  );
}

function NoteDetailActions({
  isDeleting,
  onDelete,
  onEdit,
}: {
  isDeleting: boolean;
  onDelete: () => void;
  onEdit: () => void;
}) {
  const { t } = useTranslation();
  const isDark = useColorScheme() === 'dark';
  const mainColor = useMainColor();
  const deleteBackground = isDeleting
    ? isDark
      ? UIColors.state.disabledDark
      : UIColors.state.disabledLight
    : UIColors.feedback.error;

  return (
    <View style={styles.actionsRow}>
      <Pressable
        onPress={onDelete}
        disabled={isDeleting}
        style={({ pressed }) => [
          styles.secondaryAction,
          {
            backgroundColor:
              !isDeleting && pressed ? UIColors.feedback.errorPressed : deleteBackground,
          },
        ]}>
        <ThemedText style={styles.actionText}>
          {isDeleting ? t('noteDetail.deleting') : t('common.delete')}
        </ThemedText>
      </Pressable>
      <Pressable
        onPress={onEdit}
        style={({ pressed }) => [
          styles.primaryAction,
          { backgroundColor: pressed ? mainColor.mainColorPressed : mainColor.mainColor },
        ]}>
        <ThemedText style={styles.actionText}>{t('noteDetail.edit')}</ThemedText>
      </Pressable>
    </View>
  );
}

export function NoteDetailBody({
  note,
  isDeleting,
  onDelete,
  onEdit,
}: {
  note: PersistedNote;
  isDeleting: boolean;
  onDelete: () => void;
  onEdit: () => void;
}) {
  const { t } = useTranslation();
  const empty = t('common.emDash');
  return (
    <>
      <NoteDetailTrackSection note={note} />
      <NoteDetailEventSection note={note} />
      <NoteDetailOptionalSection note={note} empty={empty} />
      <NoteDetailMetadataSection note={note} empty={empty} />
      <NoteDetailActions isDeleting={isDeleting} onDelete={onDelete} onEdit={onEdit} />
    </>
  );
}
