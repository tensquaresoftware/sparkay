import { useSyncExternalStore } from 'react';

export type RecentNote = {
  id: string;
  title: string;
  context: string;
  createdAt: number;
};

type RecentNotesState = {
  notes: RecentNote[];
};

let state: RecentNotesState = { notes: [] };
const listeners = new Set<() => void>();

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

export function addRecentNote(note: Omit<RecentNote, 'id' | 'createdAt'>) {
  const next: RecentNote = {
    ...note,
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    createdAt: Date.now(),
  };
  state = { notes: [next, ...state.notes].slice(0, 8) };
  emit();
}

export function useRecentNotes() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot).notes;
}
