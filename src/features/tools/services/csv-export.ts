import type { PersistedNote } from '@/data/db/notes-db';
import { CSV_EXPECTED_HEADERS, normalizeTimeForStorage } from '@/features/tools/services/csv-import';

function escapeCsvValue(value: string) {
  if (value.includes(';') || value.includes('\n') || value.includes('"')) {
    return `"${value.replaceAll('"', '""')}"`;
  }
  return value;
}

export function buildNotesCsv(notes: PersistedNote[], favoriteIds: Set<string>) {
  const lines: string[] = [CSV_EXPECTED_HEADERS.join(';')];

  for (const note of notes) {
    const row = [
      note.id,
      String(note.createdAt),
      note.updatedAt == null ? '' : String(note.updatedAt),
      note.artist,
      note.title,
      note.description,
      normalizeTimeForStorage(note.startTime),
      normalizeTimeForStorage(note.endTime),
      note.album,
      note.genre,
      note.trackNumber,
      note.duration ? normalizeTimeForStorage(note.duration) : '',
      note.tempo,
      note.label,
      note.year,
      String(note.isCompilation),
      String(note.isMix),
      favoriteIds.has(note.id) ? 'true' : 'false',
      note.webLink,
      note.comments,
    ].map((value) => escapeCsvValue(value ?? ''));

    lines.push(row.join(';'));
  }

  return lines.join('\n');
}
