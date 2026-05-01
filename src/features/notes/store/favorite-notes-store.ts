import { useEffect, useSyncExternalStore } from 'react';

import { clearAllFavorites, listFavoriteNoteIds, setNoteFavoriteStatus } from '@/data/db/notes-db';

let favoriteIds = new Set<string>();
const listeners = new Set<() => void>();
let hydrationPromise: Promise<void> | null = null;

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return favoriteIds;
}

async function refreshFavoriteNoteIds() {
  const ids = await listFavoriteNoteIds();
  favoriteIds = new Set(ids);
  emit();
}

async function hydrateFavoriteNoteIds() {
  if (!hydrationPromise) {
    hydrationPromise = refreshFavoriteNoteIds().finally(() => {
      hydrationPromise = null;
    });
  }
  await hydrationPromise;
}

export function useFavoriteNoteIds() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  useEffect(() => {
    void hydrateFavoriteNoteIds();
  }, []);
  return snapshot;
}

export async function syncFavoriteNotesFromDb() {
  await refreshFavoriteNoteIds();
}

export function toggleFavoriteNote(id: string) {
  const next = new Set(favoriteIds);
  const willBeFavorite = !next.has(id);
  if (!willBeFavorite) {
    next.delete(id);
  } else {
    next.add(id);
  }
  favoriteIds = next;
  emit();
  void setNoteFavoriteStatus(id, willBeFavorite)
    .then(() => {
      // Always reconcile with DB to avoid cross-screen stale states.
      void refreshFavoriteNoteIds();
    })
    .catch(() => {
      void refreshFavoriteNoteIds();
    });
}

export async function clearFavoriteNotes() {
  favoriteIds = new Set();
  emit();
  try {
    await clearAllFavorites();
  } finally {
    await refreshFavoriteNoteIds();
  }
}
