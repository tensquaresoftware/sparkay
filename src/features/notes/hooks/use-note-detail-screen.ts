import { useLocalSearchParams, useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import { Alert } from 'react-native';

import { deleteNoteById, getNoteById, type PersistedNote } from '@/data/db/notes-db';
import { refreshRecentNotes } from '@/features/home/store/recent-notes-store';
import { refreshSearchNotesSafely } from '@/features/search/store/search-notes-store';
import { useFavoriteNoteIds } from '@/features/notes/store/favorite-notes-store';
import { getNoteNavigationSession } from '@/features/notes/store/note-navigation-session-store';
import {
  replaceNoteDetail,
  replaceNoteListAfterDelete,
  returnToNoteList,
  type NoteNavContext,
} from '@/features/notes/screens/note-detail-navigation';
import { APP_ROUTES } from '@/shared/constants/app-routes';
import { useTranslation } from '@/i18n/use-translation';
import type { TranslateFn } from '@/i18n/translate';

type NoteDetailParams = {
  id?: string | string[];
  from?: string | string[];
  focusedNoteId?: string | string[];
  originId?: string | string[];
  sessionId?: string | string[];
  ids?: string | string[];
  q?: string | string[];
};

function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function parseNoteIds(idsParam: string | undefined) {
  if (!idsParam) {
    return [];
  }
  return idsParam
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean);
}

function useNoteDetailParams() {
  const params = useLocalSearchParams<NoteDetailParams>();
  return {
    id: firstParam(params.id),
    from: firstParam(params.from),
    focusedNoteId: firstParam(params.focusedNoteId),
    originId: firstParam(params.originId),
    sessionId: firstParam(params.sessionId),
    idsParam: firstParam(params.ids),
    queryFromParams: firstParam(params.q),
  };
}

function useLoadedNote(id: string | undefined, t: TranslateFn) {
  const [note, setNote] = useState<PersistedNote | null>(null);
  const [isLoading, setIsLoading] = useState(true);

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
    }, [id, t]),
  );

  return { note, isLoading };
}

function confirmNoteDelete(note: PersistedNote, t: TranslateFn, onConfirm: () => Promise<void>) {
  Alert.alert(t('noteDetail.deleteTitle'), t('noteDetail.deleteMessage'), [
    { text: t('common.cancel'), style: 'cancel' },
    { text: t('common.delete'), style: 'destructive', onPress: () => void onConfirm() },
  ]);
}

function useNoteDetailNav(route: ReturnType<typeof useNoteDetailParams>) {
  const session = getNoteNavigationSession(route.sessionId);
  const sourceIds = session?.ids ?? parseNoteIds(route.idsParam);
  const source = session?.source ?? route.from;
  const sourceQuery = session?.query ?? route.queryFromParams;
  const sourceOriginId =
    session?.originId ?? route.originId ?? route.focusedNoteId ?? route.id ?? '';
  const currentIndex = route.id ? sourceIds.indexOf(route.id) : -1;
  const hasIndexedList = sourceIds.length > 0 && currentIndex >= 0;
  const nav: NoteNavContext = {
    from: route.from,
    sourceOriginId,
    sessionId: route.sessionId,
    idsParam: route.idsParam,
    sourceQuery,
  };
  return { sourceIds, source, sourceQuery, sourceOriginId, currentIndex, hasIndexedList, nav };
}

async function deleteNoteAndReturn(input: {
  note: PersistedNote;
  t: TranslateFn;
  router: ReturnType<typeof useRouter>;
  navState: ReturnType<typeof useNoteDetailNav>;
  setIsDeleting: (next: boolean) => void;
}) {
  try {
    await deleteNoteById(input.note.id);
    await refreshRecentNotes();
    void refreshSearchNotesSafely();
    replaceNoteListAfterDelete(
      input.router,
      input.navState.source,
      input.navState.sourceOriginId === input.note.id ? '' : input.navState.sourceOriginId,
      input.navState.sourceQuery,
    );
  } catch {
    Alert.alert(input.t('noteDetail.deleteFailedTitle'), input.t('noteDetail.deleteFailedMessage'));
  } finally {
    input.setIsDeleting(false);
  }
}

function openCaptureEdit(
  router: ReturnType<typeof useRouter>,
  noteId: string,
  navState: ReturnType<typeof useNoteDetailNav>,
) {
  router.push({
    pathname: `/${APP_ROUTES.capture}`,
    params: {
      editNoteId: noteId,
      returnFrom: navState.source ?? '',
      returnSessionId: navState.nav.sessionId ?? '',
      returnOriginId: navState.sourceOriginId,
      returnQuery: navState.sourceQuery ?? '',
    },
  });
}

function useNoteDetailActions(
  note: PersistedNote | null,
  t: TranslateFn,
  navState: ReturnType<typeof useNoteDetailNav>,
) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);

  async function deleteCurrentNote() {
    if (!note) {
      return;
    }
    setIsDeleting(true);
    await deleteNoteAndReturn({ note, t, router, navState, setIsDeleting });
  }

  function handleDelete() {
    if (!note) {
      return;
    }
    confirmNoteDelete(note, t, deleteCurrentNote);
  }

  function handleEdit() {
    if (!note) {
      return;
    }
    openCaptureEdit(router, note.id, navState);
  }

  function goToIndex(nextIndex: number) {
    const targetId = navState.sourceIds[nextIndex];
    if (targetId) {
      replaceNoteDetail(router, targetId, navState.nav);
    }
  }

  return { isDeleting, handleDelete, handleEdit, goToIndex, router };
}

export function useNoteDetailScreen() {
  const { t } = useTranslation();
  const route = useNoteDetailParams();
  const { note, isLoading } = useLoadedNote(route.id, t);
  const navState = useNoteDetailNav(route);
  const actions = useNoteDetailActions(note, t, navState);
  const favoriteNoteIds = useFavoriteNoteIds();
  const { currentIndex, hasIndexedList, sourceIds } = navState;

  return {
    t,
    note,
    isLoading,
    isDeleting: actions.isDeleting,
    isFavorite: note ? favoriteNoteIds.has(note.id) : false,
    hasFirst: hasIndexedList && currentIndex > 0,
    hasPrevious: currentIndex > 0,
    hasNext: currentIndex >= 0 && currentIndex < sourceIds.length - 1,
    hasLast: hasIndexedList && currentIndex < sourceIds.length - 1,
    onFirst: () => {
      if (hasIndexedList && currentIndex > 0) {
        actions.goToIndex(0);
      }
    },
    onPrevious: () => actions.goToIndex(currentIndex - 1),
    onNext: () => actions.goToIndex(currentIndex + 1),
    onLast: () => {
      if (hasIndexedList && currentIndex < sourceIds.length - 1) {
        actions.goToIndex(sourceIds.length - 1);
      }
    },
    onReturnToList: () =>
      returnToNoteList(
        actions.router,
        navState.source,
        route.id ?? navState.sourceOriginId,
        navState.sourceQuery,
      ),
    handleDelete: actions.handleDelete,
    handleEdit: actions.handleEdit,
  };
}
