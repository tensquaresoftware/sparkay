import type { PersistedNote } from '@/data/db/notes-db';
import { CSV_EXPECTED_HEADERS } from '@/features/tools/services/csv-import';
import { buildNotesCsv } from '@/features/tools/services/csv-export';

function note(overrides: Partial<PersistedNote> = {}): PersistedNote {
  return {
    id: '123e4567-e89b-42d3-a456-426614174000',
    artist: 'Burial',
    title: 'Archangel',
    description: 'Night bus',
    startTime: '00:10',
    endTime: '00:40',
    album: 'Untrue',
    genre: 'Dubstep',
    trackNumber: '1',
    duration: '03:45',
    tempo: '140',
    label: 'Hyperdub',
    year: '2007',
    isCompilation: false,
    isMix: false,
    webLink: '',
    comments: '',
    createdAt: 1700000000000,
    updatedAt: null,
    ...overrides,
  };
}

describe('buildNotesCsv', () => {
  it('writes the canonical header as the first line', () => {
    expect(buildNotesCsv([], new Set()).split('\n')[0]).toBe(CSV_EXPECTED_HEADERS.join(';'));
  });

  it('marks a note as favorite when its id is in the favorite set', () => {
    const csv = buildNotesCsv([note()], new Set(['123e4567-e89b-42d3-a456-426614174000']));
    expect(csv.split('\n')[1]?.split(';').at(-3)).toBe('true');
  });

  it('leaves updatedAt empty when the note was never edited', () => {
    const csv = buildNotesCsv([note({ updatedAt: null })], new Set());
    expect(csv.split('\n')[1]?.split(';')[2]).toBe('');
  });

  it('quotes a field that contains the semicolon delimiter', () => {
    const csv = buildNotesCsv([note({ comments: 'keep; this' })], new Set());
    expect(csv).toContain('"keep; this"');
  });
});
