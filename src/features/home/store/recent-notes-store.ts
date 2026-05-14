import { useEffect, useSyncExternalStore } from 'react';

import { insertNote, listNotes, type PersistedNote } from '@/data/db/notes-db';
import { normalizeSearchableText } from '@/features/search/services/query-parser';
import { formatLocalNoteDateTime } from '@/shared/utils/format-note-date';

export type RecentNote = {
  id: string;
  title: string;
  noteTitle: string;
  context: string;
  artist: string;
  album: string;
  genre: string;
  description: string;
  startTime: string;
  endTime: string;
  trackNumber: string;
  duration: string;
  tempo: string;
  label: string;
  year: string;
  isCompilation: boolean;
  isMix: boolean;
  comments: string;
  createdAt: number;
  /** `null` until first edit after creation. */
  updatedAt: number | null;
  /** Single-line caption for compact cards ("Note created on …" / "Note updated on …"). */
  listDateCaption: string;
  searchableText: string;
};

export type NewCaptureNoteInput = {
  artist: string;
  album: string;
  title: string;
  genre: string;
  startTime: string;
  endTime: string;
  description: string;
  trackNumber: string;
  duration: string;
  tempo: string;
  label: string;
  year: string;
  isCompilation: boolean;
  isMix: boolean;
  comments: string;
};

type RecentNotesState = {
  notes: RecentNote[];
  hydrated: boolean;
};

let state: RecentNotesState = { notes: [], hydrated: false };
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
  return state;
}

export function addRecentNote(note: NewCaptureNoteInput) {
  return insertNote({
    artist: note.artist,
    album: note.album,
    title: note.title,
    genre: note.genre,
    startTime: note.startTime,
    endTime: note.endTime,
    description: note.description,
    trackNumber: note.trackNumber,
    duration: note.duration,
    tempo: note.tempo,
    label: note.label,
    year: note.year,
    isCompilation: note.isCompilation,
    isMix: note.isMix,
    comments: note.comments,
  }).then(() => refreshRecentNotes());
}

export function mapPersistedNotesToRecentNotes(notes: PersistedNote[]): RecentNote[] {
  return notes.map((note) => {
    const createdLabel = formatLocalNoteDateTime(note.createdAt);
    const listDateCaption =
      note.updatedAt == null
        ? `Note created on ${createdLabel}`
        : `Note updated on ${formatLocalNoteDateTime(note.updatedAt)}`;

    return {
      id: note.id,
      title: `${note.artist} - ${note.title}`,
      noteTitle: note.title,
      context: `${note.album} | ${note.genre} | ${note.startTime}-${note.endTime}`,
      artist: note.artist,
      album: note.album,
      genre: note.genre,
      description: note.description,
      startTime: note.startTime,
      endTime: note.endTime,
      trackNumber: note.trackNumber,
      duration: note.duration,
      tempo: note.tempo,
      label: note.label,
      year: note.year,
      isCompilation: note.isCompilation,
      isMix: note.isMix,
      comments: note.comments,
      createdAt: note.createdAt,
      updatedAt: note.updatedAt,
      listDateCaption,
      searchableText: normalizeSearchableText(
        `${note.artist} ${note.album} ${note.title} ${note.genre} ${note.description} ${note.startTime} ${note.endTime} ${note.trackNumber} ${note.duration} ${note.tempo} ${note.label} ${note.year} ${note.comments}`
      ),
    };
  });
}

export async function refreshRecentNotes() {
  const notes = await listNotes(30);
  state = { notes: mapPersistedNotesToRecentNotes(notes), hydrated: true };
  emit();
}

export async function hydrateRecentNotes() {
  if (state.hydrated) {
    return;
  }
  if (!hydrationPromise) {
    hydrationPromise = refreshRecentNotes().finally(() => {
      hydrationPromise = null;
    });
  }
  await hydrationPromise;
}

export function useRecentNotesHydrated() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  useEffect(() => {
    void hydrateRecentNotes();
  }, []);

  return snapshot;
}

export function useRecentNotes() {
  const snapshot = useRecentNotesHydrated();
  return snapshot.notes;
}

export function useRecentNotesStatus() {
  const snapshot = useRecentNotesHydrated();
  return { hydrated: snapshot.hydrated };
}

export function clearInMemoryRecentNotes() {
  state = { notes: [], hydrated: false };
  emit();
}
