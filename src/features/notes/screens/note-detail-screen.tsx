import { useLocalSearchParams, useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useCallback, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing, UIColors } from '@/constants/theme';
import { deleteNoteById, getNoteById, type PersistedNote } from '@/data/db/notes-db';
import { refreshRecentNotes } from '@/features/home/store/recent-notes-store';
import { refreshSearchNotesSafely } from '@/features/search/store/search-notes-store';
import { toggleFavoriteNote, useFavoriteNoteIds } from '@/features/notes/store/favorite-notes-store';
import { getNoteNavigationSession } from '@/features/notes/store/note-navigation-session-store';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useMainColor } from '@/hooks/use-main-color';
import { APP_ROUTES } from '@/shared/constants/app-routes';
import { formatLocalNoteDateTime } from '@/shared/utils/format-note-date';
import { getHeaderBarShadowStyle } from '@/shared/styles/header-bar-shadow';

const FIRST_BUTTON_X_OFFSET = -4;
const LAST_BUTTON_X_OFFSET = 4;
const FAVORITE_BUTTON_X_OFFSET = -6;

function formatValue(value: string) {
  return value.trim() ? value : '—';
}

export function NoteDetailScreen() {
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
          Alert.alert('Unable to load note', 'An error occurred while loading this note.');
        });
      return () => {
        isActive = false;
      };
    }, [id])
  );

  function handleDelete() {
    if (!note) {
      return;
    }
    Alert.alert('Delete this note?', 'This action cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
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
            Alert.alert('Delete failed', 'This note could not be deleted. Please try again.');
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
    <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} stickyHeaderIndices={[0]}>
      <View
        style={[
          styles.headerBar,
          { paddingTop: insets.top + Spacing.half, backgroundColor: mainColor.mainColor },
          getHeaderBarShadowStyle(isDark, mainColor),
        ]}>
        <View style={styles.headerContent}>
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
          <ThemedText style={styles.headerTitle}>Note</ThemedText>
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
      <ThemedView style={styles.container}>
        <View style={styles.content}>
          {isLoading ? (
            <ThemedText type="small">Loading note...</ThemedText>
          ) : !note ? (
            <ThemedView type="backgroundElement" style={styles.sectionCard}>
              <ThemedText type="smallBold">Note not found</ThemedText>
              <ThemedText type="small">The note may have been removed.</ThemedText>
            </ThemedView>
          ) : (
            <>
              <ThemedView
                type="backgroundElement"
                style={[
                  styles.sectionCard,
                  styles.emiSection,
                  {
                    borderColor: mainColor.mainColor,
                    backgroundColor: isDark ? mainColor.mainColorSurfaceDark : mainColor.mainColorSurface,
                  },
                ]}>
                <View style={[styles.sectionTitleBar, { backgroundColor: mainColor.mainColor }]}>
                  <ThemedText type="smallBold" style={styles.sectionTitleBarText}>
                    MUSICAL EVENT
                  </ThemedText>
                </View>
                <ThemedText
                  type="small"
                  style={[styles.sectionBodyText, { color: UIColors.neutral.black }]}>
                  {note.description}
                </ThemedText>
              </ThemedView>

              <ThemedView
                type="backgroundElement"
                style={[styles.sectionCard, { borderColor: optionalSectionAccent }]}>
                <View style={[styles.sectionTitleBar, { backgroundColor: optionalSectionAccent }]}>
                  <ThemedText type="smallBold" style={styles.sectionTitleBarText}>
                    MAIN INFO
                  </ThemedText>
                </View>
                <LabeledValue label="Artist" value={note.artist} />
                <LabeledValue label="Album" value={note.album} />
                <LabeledValue label="Title" value={note.title} />
                <LabeledValue label="Genre" value={note.genre} />
                <LabeledValue label="Start Time" value={note.startTime} />
                <LabeledValue label="End Time" value={note.endTime} />
              </ThemedView>

              <ThemedView
                type="backgroundElement"
                style={[styles.sectionCard, { borderColor: optionalSectionAccent }]}>
                <View style={[styles.sectionTitleBar, { backgroundColor: optionalSectionAccent }]}>
                  <ThemedText type="smallBold" style={styles.sectionTitleBarText}>
                    OPTIONAL DETAILS
                  </ThemedText>
                </View>
                <LabeledValue label="Track Number" value={formatValue(note.trackNumber)} />
                <LabeledValue label="Duration" value={formatValue(note.duration)} />
                <LabeledValue label="Tempo (BPM)" value={formatValue(note.tempo)} />
                <LabeledValue label="Label" value={formatValue(note.label)} />
                <LabeledValue label="Year" value={formatValue(note.year)} />
                <LabeledValue label="Compilation" value={note.isCompilation ? 'Yes' : 'No'} />
                <LabeledValue label="Mix" value={note.isMix ? 'Yes' : 'No'} />
                <LabeledValue label="Comments" value={formatValue(note.comments)} />
              </ThemedView>

              <ThemedView
                type="backgroundElement"
                style={[styles.sectionCard, { borderColor: optionalSectionAccent }]}>
                <View style={[styles.sectionTitleBar, { backgroundColor: optionalSectionAccent }]}>
                  <ThemedText type="smallBold" style={styles.sectionTitleBarText}>
                    NOTE INFOS
                  </ThemedText>
                </View>
                <LabeledValue label="Created on" value={formatCreatedAt(note.createdAt)} />
                <LabeledValue
                  label="Updated on"
                  value={note.updatedAt == null ? 'Never' : formatCreatedAt(note.updatedAt)}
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
                  <ThemedText style={styles.actionText}>{isDeleting ? 'Deleting…' : 'Delete'}</ThemedText>
                </Pressable>
                <Pressable
                  onPress={handleEdit}
                  style={({ pressed }) => [
                    styles.primaryAction,
                    { backgroundColor: pressed ? mainColor.mainColorPressed : mainColor.mainColor },
                  ]}>
                  <ThemedText style={styles.actionText}>Edit</ThemedText>
                </Pressable>
              </View>
            </>
          )}
        </View>
      </ThemedView>
    </ScrollView>
  );
}

function LabeledValue({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <ThemedText type="small" themeColor="textSecondary" style={styles.label}>
        {label}
      </ThemedText>
      <ThemedText type="small" style={styles.value}>
        {value}
      </ThemedText>
    </View>
  );
}

function formatCreatedAt(timestamp: number) {
  return formatLocalNoteDateTime(timestamp);
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: Spacing.three,
  },
  container: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'stretch',
  },
  headerBar: {
    paddingBottom: Spacing.one + 7,
    paddingHorizontal: Spacing.three,
  },
  headerTitle: {
    color: UIColors.neutral.white,
    textAlign: 'center',
    fontSize: 18,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    fontWeight: 700,
    marginTop: -1,
  },
  headerContent: {
    minHeight: 24,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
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
    gap: Spacing.two,
    zIndex: 2,
  },
  rightActions: {
    position: 'absolute',
    right: 0,
    height: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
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
  emiSection: {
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
  sectionBodyText: {
    paddingHorizontal: Spacing.two,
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
