import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';

import type { RecentNote } from '@/features/home/store/recent-notes-store';
import { createNoteNavigationSession } from '@/features/notes/store/note-navigation-session-store';
import { useSearchNotes } from '@/features/search/hooks/use-search-notes';
import { useSearch } from '@/features/search/hooks/use-search';
import { useListDisplayMode } from '@/features/search/store/list-display-mode-store';
import {
  useSearchQueryHistory,
  useSearchQueryHistoryHydrated,
} from '@/features/search/store/search-query-history-store';
import { APP_ROUTES } from '@/shared/constants/app-routes';

function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function openSearchNote(
  router: ReturnType<typeof useRouter>,
  filteredNotes: RecentNote[],
  note: RecentNote,
  query: string,
) {
  const sessionId = createNoteNavigationSession({
    source: 'search',
    ids: filteredNotes.map((entry) => entry.id),
    originId: note.id,
    query,
  });
  router.push({
    pathname: '/note/[id]',
    params: {
      id: note.id,
      sessionId,
      from: APP_ROUTES.search,
      focusedNoteId: note.id,
      originId: note.id,
      q: query,
    },
  });
}

export function useSearchScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    focusedNoteId?: string | string[];
    focusTick?: string | string[];
    q?: string | string[];
  }>();
  const focusedFromParams = firstParam(params.focusedNoteId);
  const focusTick = firstParam(params.focusTick);
  const queryFromParams = firstParam(params.q);
  const notes = useSearchNotes();
  const search = useSearch(notes);
  const listDisplayMode = useListDisplayMode();
  const recentQueries = useSearchQueryHistory();
  const historyHydrated = useSearchQueryHistoryHydrated();
  const [focusedNoteId, setFocusedNoteId] = useState<string | null>(null);
  const normalizedQuery = search.query.trim().replace(/\s+/g, ' ');
  const hasMatchingSavedQuery = recentQueries.some(
    (entry) => entry.trim().replace(/\s+/g, ' ').toLowerCase() === normalizedQuery.toLowerCase(),
  );

  useEffect(() => {
    if (queryFromParams === undefined) {
      return;
    }
    search.setQuery(queryFromParams);
  }, [queryFromParams, search]);

  useEffect(() => {
    if (focusedFromParams === undefined) {
      return;
    }
    setFocusedNoteId(focusedFromParams || null);
  }, [focusTick, focusedFromParams]);

  return {
    ...search,
    listDisplayMode,
    recentQueries,
    historyHydrated,
    focusedNoteId,
    setFocusedNoteId,
    normalizedQuery,
    canSaveCurrentQuery: normalizedQuery.length > 0 && !hasMatchingSavedQuery,
    openNote: (note: RecentNote) => openSearchNote(router, search.filteredNotes, note, search.query),
  };
}
