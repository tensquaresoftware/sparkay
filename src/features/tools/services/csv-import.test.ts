import {
  CSV_EXPECTED_HEADERS,
  normalizeTimeForStorage,
  validateCsvForStrictImport,
} from '@/features/tools/services/csv-import';

const VALID_ID = '123e4567-e89b-42d3-a456-426614174000';

function canonicalRow(overrides: Record<string, string> = {}): string {
  const values: Record<string, string> = {
    id: VALID_ID,
    createdAt: '1700000000000',
    updatedAt: '',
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
    isCompilation: 'false',
    isMix: 'false',
    favorite: 'true',
    webLink: '',
    comments: '',
    ...overrides,
  };
  return CSV_EXPECTED_HEADERS.map((header) => values[header] ?? '').join(';');
}

describe('normalizeTimeForStorage', () => {
  it('pads a mm:ss time to hh:mm:ss', () => {
    expect(normalizeTimeForStorage('1:02')).toBe('00:01:02');
  });
});

describe('validateCsvForStrictImport', () => {
  it('rejects a CSV that has a header and no data row', () => {
    const result = validateCsvForStrictImport(CSV_EXPECTED_HEADERS.join(';'));
    expect(result.ok).toBe(false);
  });

  it('accepts a canonical header and one valid note row', () => {
    const csv = `${CSV_EXPECTED_HEADERS.join(';')}\n${canonicalRow()}`;
    const result = validateCsvForStrictImport(csv);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.notes).toHaveLength(1);
      expect(result.notes[0]?.artist).toBe('Burial');
    }
  });

  it('rejects a header that does not match the expected columns', () => {
    const result = validateCsvForStrictImport('id;createdAt\n1;2');
    expect(result.ok).toBe(false);
  });

  it('accepts the legacy column order and remaps description', () => {
    const header =
      'id;createdAt;updatedAt;artist;album;title;genre;startTime;endTime;description;year;duration;trackNumber;tempo;label;isCompilation;isMix;favorite;webLink;comments';
    const row = `${VALID_ID};1700000000000;;Burial;Untrue;Archangel;Dubstep;00:10;00:40;Night bus;2007;03:45;1;140;Hyperdub;false;false;false;;`;
    const result = validateCsvForStrictImport(`${header}\n${row}`);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.notes[0]?.description).toBe('Night bus');
    }
  });
});
