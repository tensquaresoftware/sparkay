import type { PersistedNote } from '@/data/db/notes-db';
import { normalizeTimeForStorage } from '@/features/tools/services/csv-import';

const EXPORT_HEADERS = [
  'artist',
  'album',
  'title',
  'genre',
  'startTime',
  'endTime',
  'description',
  'year',
  'duration',
  'trackNumber',
  'tempo',
  'label',
  'isCompilation',
  'isMix',
  'favorite',
  'comments',
] as const;

function escapeCsvValue(value: string) {
  if (value.includes(';') || value.includes('\n') || value.includes('"')) {
    return `"${value.replaceAll('"', '""')}"`;
  }
  return value;
}

export function buildNotesCsv(notes: PersistedNote[], favoriteIds: Set<string>) {
  const lines: string[] = [EXPORT_HEADERS.join(';')];

  for (const note of notes) {
    const row = [
      note.artist,
      note.album,
      note.title,
      note.genre,
      normalizeTimeForStorage(note.startTime),
      normalizeTimeForStorage(note.endTime),
      note.description,
      note.year,
      note.duration ? normalizeTimeForStorage(note.duration) : '',
      note.trackNumber,
      note.tempo,
      note.label,
      String(note.isCompilation),
      String(note.isMix),
      favoriteIds.has(note.id) ? 'true' : 'false',
      note.comments,
    ].map((value) => escapeCsvValue(value ?? ''));

    lines.push(row.join(';'));
  }

  return lines.join('\n');
}
