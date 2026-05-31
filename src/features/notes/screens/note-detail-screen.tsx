import { useLocalSearchParams, useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Linking, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ScreenScrollLayout } from '@/components/screen-scroll-layout';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors, Spacing, UIColors } from '@/constants/theme';
import { deleteNoteById, getNoteById, type PersistedNote } from '@/data/db/notes-db';
import { refreshRecentNotes } from '@/features/home/store/recent-notes-store';
import { refreshSearchNotesSafely } from '@/features/search/store/search-notes-store';
import { toggleFavoriteNote, useFavoriteNoteIds } from '@/features/notes/store/favorite-notes-store';
import { getNoteNavigationSession } from '@/features/notes/store/note-navigation-session-store';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useMainColor } from '@/hooks/use-main-color';
import { APP_ROUTES } from '@/shared/constants/app-routes';
import { useTranslation } from '@/i18n/use-translation';
import { formatLocalNoteDateTime } from '@/shared/utils/format-note-date';
import { getWebLinkProviderLabel } from '@/shared/utils/get-web-link-provider-label';
import { getHeaderBarShadowStyle } from '@/shared/styles/header-bar-shadow';
import { screenHeaderBarStyles } from '@/shared/styles/screen-header-bar';
import { ScreenHeaderTitle } from '@/shared/styles/screen-header-title';

const FIRST_BUTTON_X_OFFSET = -4;
const LAST_BUTTON_X_OFFSET = 4;
const FAVORITE_BUTTON_X_OFFSET = -6;
/** Gap between header nav icons (was Spacing.two; doubled for easier taps). */
const NOTE_HEADER_NAV_GAP = Spacing.three;
/** Long comments: block without waiting for column width measurement. */
const COMMENT_INLINE_MAX_LENGTH = 44;

type CommentsLayoutMode = 'inline' | 'block';

function resolveCommentsLayoutMode(trimmed: string): CommentsLayoutMode {
  if (trimmed.includes('\n')) {
    return 'block';
  }
  if (trimmed.length > COMMENT_INLINE_MAX_LENGTH) {
    return 'block';
  }
  return 'inline';
}

export function NoteDetailScreen() {
  const { t, locale } = useTranslation();
  const params = useLocalSearchParams<{
    id?: string | string[];
    from?: string | string[];
    focusedNoteId?: string | string[];
    originId?: string | string[];
    sessionId?: string | string[];
    ids?: string | string[];
    q?: string | string[];
  }>();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  const from = Array.isArray(params.from) ? params.from[0] : params.from;
  const focusedNoteId = Array.isArray(params.focusedNoteId) ? params.focusedNoteId[0] : params.focusedNoteId;
  const originId = Array.isArray(params.originId) ? params.originId[0] : params.originId;
  const sessionId = Array.isArray(params.sessionId) ? params.sessionId[0] : params.sessionId;
  const idsParam = Array.isArray(params.ids) ? params.ids[0] : params.ids;
  const queryFromParams = Array.isArray(params.q) ? params.q[0] : params.q;
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const mainColor = useMainColor();
  const optionalSectionAccent = isDark ? UIColors.noteCards.recent.dark.band : UIColors.neutral.black;
  /**
   * Track info and musical event cards: always the light-theme palette (tuned in light mode).
   * `surfacePressed` is darker than `surface`; `surfaceDark` is a separate dark-UI token and must not be used here.
   */
  const accentPaneSurface = mainColor.mainColorSurface;
  const accentPaneSurfacePressed = mainColor.mainColorSurfacePressed;
  const [note, setNote] = useState<PersistedNote | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const favoriteNoteIds = useFavoriteNoteIds();
  const session = getNoteNavigationSession(sessionId);
  const sourceIds =
    session?.ids ??
    (idsParam
      ? idsParam
          .split(',')
          .map((entry) => entry.trim())
          .filter(Boolean)
      : []);
  const source = session?.source ?? from;
  const sourceQuery = session?.query ?? queryFromParams;
  const sourceOriginId = session?.originId ?? originId ?? focusedNoteId ?? id ?? '';
  const currentIndex = id ? sourceIds.indexOf(id) : -1;
  const hasIndexedList = sourceIds.length > 0 && currentIndex >= 0;
  const hasFirst = hasIndexedList && currentIndex > 0;
  const hasPrevious = currentIndex > 0;
  const hasNext = currentIndex >= 0 && currentIndex < sourceIds.length - 1;
  const hasLast = hasIndexedList && currentIndex < sourceIds.length - 1;
  const firstId = hasIndexedList ? sourceIds[0] : null;
  const previousId = hasPrevious ? sourceIds[currentIndex - 1] : null;
  const nextId = hasNext ? sourceIds[currentIndex + 1] : null;
  const lastId = hasIndexedList ? sourceIds[sourceIds.length - 1] : null;
  const isFavorite = note ? favoriteNoteIds.has(note.id) : false;

  function formatValue(value: string) {
    return value.trim() ? value : t('common.emDash');
  }

  function formatCreatedAt(timestamp: number) {
    return formatLocalNoteDateTime(timestamp, locale);
  }

  useFocusEffect(
    useCallback(() => {
      let isActive = true;
      if (!id) {
        setIsLoading(false);
        return () => {
          isActive = false;
        };
      }
      setIsLoading(true);
      void getNoteById(id)
        .then((loaded) => {
          if (!isActive) {
            return;
          }
          setNote(loaded);
          setIsLoading(false);
        })
        .catch(() => {
          if (!isActive) {
            return;
          }
          setNote(null);
          setIsLoading(false);
          Alert.alert(t('noteDetail.loadErrorTitle'), t('noteDetail.loadErrorMessage'));
        });
      return () => {
        isActive = false;
      };
    }, [id, t])
  );

  function handleDelete() {
    if (!note) {
      return;
    }
    Alert.alert(t('noteDetail.deleteTitle'), t('noteDetail.deleteMessage'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('common.delete'),
        style: 'destructive',
        onPress: async () => {
          setIsDeleting(true);
          try {
            await deleteNoteById(note.id);
            await refreshRecentNotes();
            void refreshSearchNotesSafely();
            if (source === APP_ROUTES.search) {
              router.replace({
                pathname: `/${APP_ROUTES.search}`,
                params: {
                  focusedNoteId: sourceOriginId === note.id ? '' : sourceOriginId,
                  focusTick: String(Date.now()),
                  q: sourceQuery ?? '',
                },
              });
              return;
            }
            if (source === APP_ROUTES.home) {
              router.replace({
                pathname: `/${APP_ROUTES.home}`,
                params: {
                  focusedNoteId: sourceOriginId === note.id ? '' : sourceOriginId,
                  focusTick: String(Date.now()),
                },
              });
              return;
            }
            router.replace(`/${APP_ROUTES.home}`);
          } catch {
            Alert.alert(t('noteDetail.deleteFailedTitle'), t('noteDetail.deleteFailedMessage'));
          } finally {
            setIsDeleting(false);
          }
        },
      },
    ]);
  }

  function handleEdit() {
    if (!note) {
      return;
    }
    router.push({
      pathname: `/${APP_ROUTES.capture}`,
      params: {
        editNoteId: note.id,
        returnFrom: source ?? '',
        returnSessionId: sessionId ?? '',
        returnOriginId: sourceOriginId,
        returnQuery: sourceQuery ?? '',
      },
    });
  }

  function handleReturnToList() {
    const focusedTargetId = id ?? sourceOriginId;
    if (source === APP_ROUTES.search) {
      router.push({
        pathname: `/${APP_ROUTES.search}`,
        params: {
          focusedNoteId: focusedTargetId,
          focusTick: String(Date.now()),
          q: sourceQuery ?? '',
        },
      });
      return;
    }
    if (source === APP_ROUTES.home) {
      router.push({
        pathname: `/${APP_ROUTES.home}`,
        params: {
          focusedNoteId: focusedTargetId,
          focusTick: String(Date.now()),
        },
      });
      return;
    }
    router.replace(`/${APP_ROUTES.home}`);
  }

  function handlePrevious() {
    if (!hasPrevious || !previousId) {
      return;
    }
    router.replace({
      pathname: `/${APP_ROUTES.note}/${previousId}`,
      params: {
        from: from ?? '',
        focusedNoteId: previousId,
        originId: sourceOriginId,
        sessionId: sessionId ?? '',
        ids: idsParam ?? '',
        q: sourceQuery ?? '',
      },
    });
  }

  function handleFirst() {
    if (!hasFirst || !firstId) {
      return;
    }
    router.replace({
      pathname: `/${APP_ROUTES.note}/${firstId}`,
      params: {
        from: from ?? '',
        focusedNoteId: firstId,
        originId: sourceOriginId,
        sessionId: sessionId ?? '',
        ids: idsParam ?? '',
        q: sourceQuery ?? '',
      },
    });
  }

  function handleNext() {
    if (!hasNext || !nextId) {
      return;
    }
    router.replace({
      pathname: `/${APP_ROUTES.note}/${nextId}`,
      params: {
        from: from ?? '',
        focusedNoteId: nextId,
        originId: sourceOriginId,
        sessionId: sessionId ?? '',
        ids: idsParam ?? '',
        q: sourceQuery ?? '',
      },
    });
  }

  function handleLast() {
    if (!hasLast || !lastId) {
      return;
    }
    router.replace({
      pathname: `/${APP_ROUTES.note}/${lastId}`,
      params: {
        from: from ?? '',
        focusedNoteId: lastId,
        originId: sourceOriginId,
        sessionId: sessionId ?? '',
        ids: idsParam ?? '',
        q: sourceQuery ?? '',
      },
    });
  }

  return (
    <ScreenScrollLayout
      contentContainerStyle={styles.scrollContent}
      header={
        <View
          style={[
            screenHeaderBarStyles.bar,
            { paddingTop: insets.top + Spacing.half, backgroundColor: mainColor.mainColor },
            getHeaderBarShadowStyle(isDark, mainColor),
          ]}>
        <View style={screenHeaderBarStyles.content}>
          <View style={styles.leftActions}>
            <Pressable
              onPress={handleFirst}
              disabled={!hasFirst}
              hitSlop={8}
              style={[styles.backButton, styles.firstButton, !hasFirst ? styles.navButtonDisabled : null]}>
              <Ionicons
                name="play-skip-back"
                size={16}
                color={!hasFirst ? mainColor.mainColorSubdued : UIColors.neutral.white}
              />
            </Pressable>
            <Pressable
              onPress={handlePrevious}
              disabled={!hasPrevious}
              hitSlop={8}
              style={[styles.backButton, !hasPrevious ? styles.navButtonDisabled : null]}>
              <Ionicons
                name="caret-back"
                size={16}
                style={styles.caretNavIconWide}
                color={!hasPrevious ? mainColor.mainColorSubdued : UIColors.neutral.white}
              />
            </Pressable>
            <Pressable onPress={handleReturnToList} hitSlop={8} style={styles.listButton}>
              <Ionicons name="reorder-four" size={15} color={UIColors.neutral.white} />
            </Pressable>
          </View>
          <ScreenHeaderTitle style={screenHeaderBarStyles.titleOverlay}>
            {t('noteDetail.title')}
          </ScreenHeaderTitle>
          <View style={styles.rightActions}>
            {note ? (
              <Pressable onPress={() => toggleFavoriteNote(note.id)} hitSlop={8} style={styles.favoriteHeaderButton}>
                <Ionicons
                  name={isFavorite ? 'heart' : 'heart'}
                  size={17}
                  style={styles.favoriteHeaderIcon}
                  color={isFavorite ? UIColors.neutral.white : mainColor.mainColorSubdued}
                />
              </Pressable>
            ) : null}
            <Pressable
              onPress={handleNext}
              disabled={!hasNext}
              hitSlop={8}
              style={[styles.nextButton, !hasNext ? styles.navButtonDisabled : null]}>
              <Ionicons
                name="caret-forward"
                size={16}
                style={styles.caretNavIconWide}
                color={!hasNext ? mainColor.mainColorSubdued : UIColors.neutral.white}
              />
            </Pressable>
            <Pressable
              onPress={handleLast}
              disabled={!hasLast}
              hitSlop={8}
              style={[styles.nextButton, styles.lastButton, !hasLast ? styles.navButtonDisabled : null]}>
              <Ionicons
                name="play-skip-forward"
                size={16}
                color={!hasLast ? mainColor.mainColorSubdued : UIColors.neutral.white}
              />
            </Pressable>
          </View>
        </View>
        </View>
      }>
      <ThemedView style={styles.container}>
        <View style={styles.content}>
          {isLoading ? (
            <ThemedText type="small">{t('noteDetail.loading')}</ThemedText>
          ) : !note ? (
            <ThemedView type="backgroundElement" style={styles.sectionCard}>
              <ThemedText type="smallBold">{t('noteDetail.notFoundTitle')}</ThemedText>
              <ThemedText type="small">{t('noteDetail.notFoundBody')}</ThemedText>
            </ThemedView>
          ) : (
            <>
              <View
                style={[styles.sectionCard, styles.accentSectionCard, { borderColor: mainColor.mainColor }]}>
                <View style={[styles.sectionTitleBar, { backgroundColor: mainColor.mainColor }]}>
                  <ThemedText type="smallBold" style={styles.sectionTitleBarText}>
                    {t('noteDetail.trackInfo')}
                  </ThemedText>
                </View>
                <View style={[styles.accentFieldsPane, { backgroundColor: accentPaneSurface }]}>
                  <LabeledValue
                    label={t('noteDetail.fields.artist')}
                    value={note.artist}
                    useLightThemeText
                  />
                  <LabeledValue
                    label={t('noteDetail.fields.title')}
                    value={note.title}
                    useLightThemeText
                  />
                </View>
              </View>

              <View
                style={[styles.sectionCard, styles.accentSectionCard, { borderColor: mainColor.mainColor }]}>
                <View style={[styles.sectionTitleBar, { backgroundColor: mainColor.mainColor }]}>
                  <ThemedText type="smallBold" style={styles.sectionTitleBarText}>
                    {t('noteDetail.musicalEvent')}
                  </ThemedText>
                </View>
                <View style={[styles.accentPane, { backgroundColor: accentPaneSurface }]}>
                  <ThemedText type="small" style={styles.accentPaneBodyText}>
                    {note.description}
                  </ThemedText>
                </View>
                <View style={[styles.accentFieldsPane, { backgroundColor: accentPaneSurfacePressed }]}>
                  <LabeledValue
                    label={t('noteDetail.fields.startTime')}
                    value={note.startTime}
                    useLightThemeText
                  />
                  <LabeledValue
                    label={t('noteDetail.fields.endTime')}
                    value={note.endTime}
                    useLightThemeText
                  />
                </View>
              </View>

              <ThemedView
                type="backgroundElement"
                style={[styles.sectionCard, { borderColor: optionalSectionAccent }]}>
                <View style={[styles.sectionTitleBar, { backgroundColor: optionalSectionAccent }]}>
                  <ThemedText type="smallBold" style={styles.sectionTitleBarText}>
                    {t('noteDetail.optionalDetails')}
                  </ThemedText>
                </View>
                <LabeledValue label={t('noteDetail.fields.album')} value={formatValue(note.album)} />
                <LabeledValue label={t('noteDetail.fields.genre')} value={formatValue(note.genre)} />
                <LabeledValue
                  label={t('noteDetail.fields.trackNumber')}
                  value={formatValue(note.trackNumber)}
                />
                <LabeledValue label={t('noteDetail.fields.duration')} value={formatValue(note.duration)} />
                <LabeledValue label={t('noteDetail.fields.tempo')} value={formatValue(note.tempo)} />
                <LabeledValue label={t('noteDetail.fields.label')} value={formatValue(note.label)} />
                <LabeledValue label={t('noteDetail.fields.year')} value={formatValue(note.year)} />
                <LabeledValue
                  label={t('noteDetail.fields.compilation')}
                  value={note.isCompilation ? t('common.yes') : t('common.no')}
                />
                <LabeledValue
                  label={t('noteDetail.fields.mix')}
                  value={note.isMix ? t('common.yes') : t('common.no')}
                />
                <LinkLabeledValue
                  label={t('noteDetail.fields.webLink')}
                  rawValue={note.webLink}
                  formattedEmpty={formatValue('')}
                  linkColor={mainColor.mainColor}
                />
                <CommentsLabeledValue
                  label={t('noteDetail.fields.comments')}
                  rawValue={note.comments}
                  formattedEmpty={formatValue('')}
                  pageBackgroundColor={isDark ? Colors.dark.background : Colors.light.background}
                />
              </ThemedView>

              <ThemedView
                type="backgroundElement"
                style={[styles.sectionCard, { borderColor: optionalSectionAccent }]}>
                <View style={[styles.sectionTitleBar, { backgroundColor: optionalSectionAccent }]}>
                  <ThemedText type="smallBold" style={styles.sectionTitleBarText}>
                    {t('noteDetail.metadata')}
                  </ThemedText>
                </View>
                <LabeledValue
                  label={t('noteDetail.fields.createdOn')}
                  value={formatCreatedAt(note.createdAt)}
                />
                <LabeledValue
                  label={t('noteDetail.fields.updatedOn')}
                  value={note.updatedAt == null ? t('common.emDash') : formatCreatedAt(note.updatedAt)}
                />
              </ThemedView>

              <View style={styles.actionsRow}>
                <Pressable
                  onPress={handleDelete}
                  disabled={isDeleting}
                  style={({ pressed }) => [
                    styles.secondaryAction,
                    {
                      backgroundColor: isDeleting
                        ? (isDark ? UIColors.state.disabledDark : UIColors.state.disabledLight)
                        : pressed
                          ? UIColors.feedback.errorPressed
                          : UIColors.feedback.error,
                    },
                  ]}>
                  <ThemedText style={styles.actionText}>
                    {isDeleting ? t('noteDetail.deleting') : t('common.delete')}
                  </ThemedText>
                </Pressable>
                <Pressable
                  onPress={handleEdit}
                  style={({ pressed }) => [
                    styles.primaryAction,
                    { backgroundColor: pressed ? mainColor.mainColorPressed : mainColor.mainColor },
                  ]}>
                  <ThemedText style={styles.actionText}>{t('noteDetail.edit')}</ThemedText>
                </Pressable>
              </View>
            </>
          )}
        </View>
      </ThemedView>
    </ScreenScrollLayout>
  );
}

function CommentsLabeledValue({
  label,
  rawValue,
  formattedEmpty,
  pageBackgroundColor,
}: {
  label: string;
  rawValue: string;
  formattedEmpty: string;
  pageBackgroundColor: string;
}) {
  const trimmed = rawValue.trim();
  const [valueColumnWidth, setValueColumnWidth] = useState(0);
  const [forceBlockFromLineCount, setForceBlockFromLineCount] = useState(false);

  useEffect(() => {
    setForceBlockFromLineCount(false);
  }, [trimmed]);

  const layoutMode = useMemo((): CommentsLayoutMode => {
    if (forceBlockFromLineCount) {
      return 'block';
    }
    return resolveCommentsLayoutMode(trimmed);
  }, [forceBlockFromLineCount, trimmed]);

  function handleValueColumnLayout(width: number) {
    if (width > 0) {
      setValueColumnWidth((current) => (current === width ? current : width));
    }
  }

  function handleInlineTextLayout(lineCount: number) {
    if (lineCount > 1) {
      setForceBlockFromLineCount(true);
    }
  }

  if (!trimmed) {
    return <LabeledValue label={label} value={formattedEmpty} />;
  }

  if (layoutMode === 'block') {
    return (
      <View style={styles.commentsBlockSection}>
        <ThemedText type="small" themeColor="textSecondary" style={styles.commentsBlockLabel}>
          {label}
        </ThemedText>
        <View style={[styles.commentsPane, { backgroundColor: pageBackgroundColor }]}>
          <ThemedText type="small" style={styles.commentsPaneText}>
            {trimmed}
          </ThemedText>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.row}>
      <ThemedText type="small" themeColor="textSecondary" style={styles.label}>
        {label}
      </ThemedText>
      <View
        style={styles.commentsValueColumn}
        onLayout={(event) => handleValueColumnLayout(Math.round(event.nativeEvent.layout.width))}>
        <ThemedText
          key={valueColumnWidth > 0 ? `w${valueColumnWidth}` : 'w0'}
          type="small"
          style={[
            styles.commentsInlineValueText,
            valueColumnWidth > 0 ? { width: valueColumnWidth } : styles.commentsInlineValueFlex,
          ]}
          onTextLayout={(event) => handleInlineTextLayout(event.nativeEvent.lines.length)}>
          {trimmed}
        </ThemedText>
      </View>
    </View>
  );
}

function LinkLabeledValue({
  label,
  rawValue,
  formattedEmpty,
  linkColor,
}: {
  label: string;
  rawValue: string;
  formattedEmpty: string;
  linkColor: string;
}) {
  const { t } = useTranslation();
  const trimmed = rawValue.trim();
  if (!trimmed) {
    return <LabeledValue label={label} value={formattedEmpty} />;
  }

  const provider = getWebLinkProviderLabel(trimmed);
  const capsuleLabel = provider?.displayLabel ?? t('noteDetail.webLinkProviderGeneric');
  const accessibilityLabel = t('noteDetail.openWebLink', { provider: capsuleLabel });

  async function openLink() {
    try {
      const canOpen = await Linking.canOpenURL(trimmed);
      if (!canOpen) {
        return;
      }
      await Linking.openURL(trimmed);
    } catch {
      // Ignore failed opens (invalid URL on device).
    }
  }

  return (
    <View style={[styles.row, styles.webLinkRow]}>
      <ThemedText type="small" themeColor="textSecondary" style={styles.label}>
        {label}
      </ThemedText>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        onPress={() => {
          void openLink();
        }}
        style={({ pressed }) => [
          styles.webLinkCapsule,
          {
            backgroundColor: linkColor,
            opacity: pressed ? 0.82 : 1,
          },
        ]}>
        <ThemedText type="smallBold" style={styles.webLinkCapsuleText} numberOfLines={1}>
          {capsuleLabel}
        </ThemedText>
      </Pressable>
    </View>
  );
}

function LabeledValue({
  label,
  value,
  useLightThemeText = false,
}: {
  label: string;
  value: string;
  useLightThemeText?: boolean;
}) {
  return (
    <View style={styles.row}>
      {useLightThemeText ? (
        <ThemedText type="small" style={[styles.label, { color: Colors.light.textSecondary }]}>
          {label}
        </ThemedText>
      ) : (
        <ThemedText type="small" themeColor="textSecondary" style={styles.label}>
          {label}
        </ThemedText>
      )}
      {useLightThemeText ? (
        <ThemedText type="small" style={[styles.value, { color: Colors.light.text }]}>
          {value}
        </ThemedText>
      ) : (
        <ThemedText type="small" style={styles.value}>
          {value}
        </ThemedText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    paddingBottom: Spacing.three,
  },
  container: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'stretch',
  },
  backButton: {
    width: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  firstButton: {
    transform: [{ translateX: FIRST_BUTTON_X_OFFSET }],
  },
  leftActions: {
    position: 'absolute',
    left: 0,
    height: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: NOTE_HEADER_NAV_GAP,
    zIndex: 2,
  },
  rightActions: {
    position: 'absolute',
    right: 0,
    height: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: NOTE_HEADER_NAV_GAP,
    zIndex: 2,
  },
  listButton: {
    width: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ translateX: 5 }],
  },
  nextButton: {
    width: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  lastButton: {
    transform: [{ translateX: LAST_BUTTON_X_OFFSET }],
  },
  navButtonDisabled: {
    opacity: 1,
  },
  content: {
    width: '100%',
    maxWidth: 480,
    gap: Spacing.three,
    alignSelf: 'center',
    paddingHorizontal: Spacing.three,
    marginTop: Spacing.three,
    paddingBottom: Spacing.three,
  },
  sectionCard: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
    paddingBottom: Spacing.two,
    gap: Spacing.two,
  },
  accentSectionCard: {
    paddingBottom: 0,
    gap: 0,
  },
  accentPane: {
    paddingHorizontal: Spacing.two,
    paddingTop: Spacing.two,
    paddingBottom: Spacing.two,
  },
  accentPaneBodyText: {
    color: UIColors.neutral.black,
  },
  accentFieldsPane: {
    paddingTop: Spacing.two,
    paddingBottom: Spacing.two,
    gap: Spacing.two,
  },
  sectionTitleBar: {
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
    marginBottom: 0,
  },
  sectionTitleBarText: {
    color: UIColors.neutral.white,
  },
  favoriteHeaderButton: {
    width: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
    transform: [{ translateX: FAVORITE_BUTTON_X_OFFSET }],
  },
  favoriteHeaderIcon: {
    marginTop: 0,
  },
  /** Same approach as pagination: native caret direction + horizontal stretch (no mirrored `play`). */
  caretNavIconWide: {
    transform: [{ scaleX: 1.28 }],
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: Spacing.two,
    gap: Spacing.one,
  },
  label: {
    width: 110,
  },
  value: {
    flex: 1,
    fontWeight: 700,
  },
  webLinkRow: {
    alignItems: 'center',
  },
  webLinkCapsule: {
    flexShrink: 1,
    maxWidth: '100%',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
    alignSelf: 'flex-start',
  },
  webLinkCapsuleText: {
    color: UIColors.neutral.white,
    fontSize: 13,
    lineHeight: 16,
  },
  commentsBlockSection: {
    gap: Spacing.one,
    paddingBottom: Spacing.half,
  },
  commentsBlockLabel: {
    paddingHorizontal: Spacing.two,
  },
  commentsPane: {
    marginHorizontal: Spacing.two,
    borderRadius: 8,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.two,
  },
  commentsPaneText: {
    fontWeight: '500',
    lineHeight: 20,
  },
  commentsValueColumn: {
    flex: 1,
    minWidth: 0,
  },
  commentsInlineValueText: {
    flexGrow: 0,
    flexShrink: 1,
    fontWeight: 700,
  },
  commentsInlineValueFlex: {
    flex: 1,
    fontWeight: 700,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  primaryAction: {
    flex: 1,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.two,
  },
  secondaryAction: {
    flex: 1,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.two,
  },
  actionText: {
    color: UIColors.neutral.white,
    fontWeight: 700,
  },
});
