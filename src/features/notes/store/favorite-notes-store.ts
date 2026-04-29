import { useSyncExternalStore } from 'react';

let favoriteIds = new Set<string>();
const listeners = new Set<() => void>();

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

export function useFavoriteNoteIds() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

export function toggleFavoriteNote(id: string) {
  const next = new Set(favoriteIds);
  if (next.has(id)) {
    next.delete(id);
  } else {
    next.add(id);
  }
  favoriteIds = next;
  emit();
}
