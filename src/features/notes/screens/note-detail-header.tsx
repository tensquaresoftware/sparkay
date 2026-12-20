import { Pressable, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Spacing, UIColors } from '@/constants/theme';
import { toggleFavoriteNote } from '@/features/notes/store/favorite-notes-store';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useMainColor } from '@/hooks/use-main-color';
import { getHeaderBarShadowStyle } from '@/shared/styles/header-bar-shadow';
import { screenHeaderBarStyles } from '@/shared/styles/screen-header-bar';
import { ScreenHeaderTitle } from '@/shared/styles/screen-header-title';
import { useTranslation } from '@/i18n/use-translation';
import { noteDetailStyles as styles } from '@/features/notes/screens/note-detail-styles';

type NoteDetailHeaderProps = {
  noteId: string | undefined;
  isFavorite: boolean;
  hasFirst: boolean;
  hasPrevious: boolean;
  hasNext: boolean;
  hasLast: boolean;
  onFirst: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onLast: () => void;
  onReturnToList: () => void;
};

function NoteDetailNavButton({
  icon,
  enabled,
  onPress,
  extraStyle,
  wideCaret,
}: {
  icon: 'play-skip-back' | 'caret-back' | 'caret-forward' | 'play-skip-forward';
  enabled: boolean;
  onPress: () => void;
  extraStyle?: object;
  wideCaret?: boolean;
}) {
  const mainColor = useMainColor();
  return (
    <Pressable
      onPress={onPress}
      disabled={!enabled}
      hitSlop={8}
      style={[styles.backButton, extraStyle, !enabled ? styles.navButtonDisabled : null]}>
      <Ionicons
        name={icon}
        size={16}
        style={wideCaret ? styles.caretNavIconWide : undefined}
        color={!enabled ? mainColor.mainColorSubdued : UIColors.neutral.white}
      />
    </Pressable>
  );
}

function NoteDetailHeaderLeft({
  hasFirst,
  hasPrevious,
  onFirst,
  onPrevious,
  onReturnToList,
}: Pick<NoteDetailHeaderProps, 'hasFirst' | 'hasPrevious' | 'onFirst' | 'onPrevious' | 'onReturnToList'>) {
  return (
    <View style={styles.leftActions}>
      <NoteDetailNavButton
        icon="play-skip-back"
        enabled={hasFirst}
        onPress={onFirst}
        extraStyle={styles.firstButton}
      />
      <NoteDetailNavButton
        icon="caret-back"
        enabled={hasPrevious}
        onPress={onPrevious}
        wideCaret
      />
      <Pressable onPress={onReturnToList} hitSlop={8} style={styles.listButton}>
        <Ionicons name="reorder-four" size={15} color={UIColors.neutral.white} />
      </Pressable>
    </View>
  );
}

function NoteDetailHeaderRight({
  noteId,
  isFavorite,
  hasNext,
  hasLast,
  onNext,
  onLast,
}: Pick<NoteDetailHeaderProps, 'noteId' | 'isFavorite' | 'hasNext' | 'hasLast' | 'onNext' | 'onLast'>) {
  const mainColor = useMainColor();
  return (
    <View style={styles.rightActions}>
      {noteId ? (
        <Pressable
          onPress={() => toggleFavoriteNote(noteId)}
          hitSlop={8}
          style={styles.favoriteHeaderButton}>
          <Ionicons
            name="heart"
            size={17}
            style={styles.favoriteHeaderIcon}
            color={isFavorite ? UIColors.neutral.white : mainColor.mainColorSubdued}
          />
        </Pressable>
      ) : null}
      <NoteDetailNavButton icon="caret-forward" enabled={hasNext} onPress={onNext} wideCaret />
      <NoteDetailNavButton
        icon="play-skip-forward"
        enabled={hasLast}
        onPress={onLast}
        extraStyle={styles.lastButton}
      />
    </View>
  );
}

export function NoteDetailHeader(props: NoteDetailHeaderProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const isDark = useColorScheme() === 'dark';
  const mainColor = useMainColor();

  return (
    <View
      style={[
        screenHeaderBarStyles.bar,
        { paddingTop: insets.top + Spacing.half, backgroundColor: mainColor.mainColor },
        getHeaderBarShadowStyle(isDark, mainColor),
      ]}>
      <View style={screenHeaderBarStyles.content}>
        <NoteDetailHeaderLeft
          hasFirst={props.hasFirst}
          hasPrevious={props.hasPrevious}
          onFirst={props.onFirst}
          onPrevious={props.onPrevious}
          onReturnToList={props.onReturnToList}
        />
        <ScreenHeaderTitle style={screenHeaderBarStyles.titleOverlay}>
          {t('noteDetail.title')}
        </ScreenHeaderTitle>
        <NoteDetailHeaderRight
          noteId={props.noteId}
          isFavorite={props.isFavorite}
          hasNext={props.hasNext}
          hasLast={props.hasLast}
          onNext={props.onNext}
          onLast={props.onLast}
        />
      </View>
    </View>
  );
}
