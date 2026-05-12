import { useEffect, useSyncExternalStore } from 'react';

import { listAllNotes } from '@/data/db/notes-db';
import { mapPersistedNotesToRecentNotes, type RecentNote } from '@/features/home/store/recent-notes-store';

type SearchNotesState = {
  notes: RecentNote[];
  hydrated: boolean;
};

let state: SearchNotesState = { notes: [], hydrated: false };
const listeners = new Set<() => void>();
let hydrationPromise: Promise<void> | null = null;
let refreshSequence = 0;

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return state;
}

export async function refreshSearchNotes() {
  const sequence = refreshSequence + 1;
  refreshSequence = sequence;
  const startedAt = Date.now();
  const notes = await listAllNotes();
  if (sequence !== refreshSequence) {
    return;
  }
  state = { notes: mapPersistedNotesToRecentNotes(notes), hydrated: true };
  emit();
  if (process.env.NODE_ENV !== 'production' && notes.length >= 1000) {
    console.info(`[SearchPerf] refreshed ${notes.length} notes in ${Date.now() - startedAt}ms`);
  }
}

export async function refreshSearchNotesSafely() {
  try {
    await refreshSearchNotes();
  } catch (error) {
    console.warn('Failed to refresh Search notes after note mutation.', error);
  }
}

export async function hydrateSearchNotes() {
  if (state.hydrated) {
    return;
  }
  if (!hydrationPromise) {
    hydrationPromise = refreshSearchNotes().finally(() => {
      hydrationPromise = null;
    });
  }
  await hydrationPromise;
}

export function useSearchNotesHydrated() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  useEffect(() => {
    void hydrateSearchNotes();
  }, []);

  return snapshot;
}

export function useSearchNotes() {
  const snapshot = useSearchNotesHydrated();
  return snapshot.notes;
}
