import type { ImportNoteInput, NewNoteInput } from '@/data/db/notes-db';
import { isValidNoteUuid, newNoteUuid } from '@/data/db/notes-db';
import {
  INITIAL_CAPTURE_VALUES,
  type CaptureFormValues,
  validateCaptureForm,
} from '@/features/capture/validation/capture-schema';

const CSV_NOTE_FIELD_HEADERS = [
  'artist',
  'title',
  'description',
  'startTime',
  'endTime',
  'album',
  'genre',
  'trackNumber',
  'duration',
  'tempo',
  'label',
  'year',
  'isCompilation',
  'isMix',
  'favorite',
  'webLink',
  'comments',
] as const;

export const CSV_EXPECTED_HEADERS = ['id', 'createdAt', 'updatedAt', ...CSV_NOTE_FIELD_HEADERS] as const;

/** Pre–V1.48 column order (album/title before description). Import accepts this layout and remaps. */
const LEGACY_CSV_EXPECTED_HEADERS = [
  'id',
  'createdAt',
  'updatedAt',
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
  'webLink',
  'comments',
] as const;

type CsvNoteFieldHeader = (typeof CSV_NOTE_FIELD_HEADERS)[number];
type ExpectedHeader = (typeof CSV_EXPECTED_HEADERS)[number];
type LegacyExpectedHeader = (typeof LEGACY_CSV_EXPECTED_HEADERS)[number];

type CsvHeaderLayout =
  | { kind: 'canonical'; sourceHeaders: readonly ExpectedHeader[] }
  | { kind: 'legacy'; sourceHeaders: readonly LegacyExpectedHeader[] };

export type CsvImportValidationResult =
  | { ok: true; notes: ImportNoteInput[]; totalRows: number }
  | { ok: false; errors: string[] };

function parseTimeToSeconds(raw: string) {
  const trimmed = raw.trim();
  const parts = trimmed.split(':');
  if (!(parts.length === 2 || parts.length === 3)) {
    return null;
  }
  if (parts.some((part) => part.length === 0 || !/^\d+$/.test(part))) {
    return null;
  }
  const [hh, mm, ss] =
    parts.length === 2
      ? [0, Number.parseInt(parts[0], 10), Number.parseInt(parts[1], 10)]
      : [
          Number.parseInt(parts[0], 10),
          Number.parseInt(parts[1], 10),
          Number.parseInt(parts[2], 10),
        ];

  if (hh < 0 || hh > 99 || mm < 0 || mm > 59 || ss < 0 || ss > 59) {
    return null;
  }
  return hh * 3600 + mm * 60 + ss;
}

function formatSecondsAsHhMmSs(totalSeconds: number) {
  const hh = Math.floor(totalSeconds / 3600);
  const mm = Math.floor((totalSeconds % 3600) / 60);
  const ss = totalSeconds % 60;
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
}

export function normalizeTimeForStorage(raw: string) {
  const seconds = parseTimeToSeconds(raw);
  if (seconds === null) {
    return raw.trim();
  }
  return formatSecondsAsHhMmSs(seconds);
}

function normalizeCsvContent(raw: string) {
  return raw.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
}

function detectDelimiter(headerLine: string) {
  const semicolons = headerLine.split(';').length - 1;
  const commas = headerLine.split(',').length - 1;
  return semicolons >= commas ? ';' : ',';
}

/**
 * Split one CSV row on delimiter, respecting RFC 4180–style double quotes.
 * Doubled quotes ("") inside a field become a single " in the output.
 */
function splitStrictCsvLine(line: string, delimiter: string): string[] {
  const fields: string[] = [];
  let current = '';
  let i = 0;
  let inQuotes = false;

  while (i < line.length) {
    const c = line[i]!;

    if (!inQuotes) {
      if (c === '"') {
        inQuotes = true;
        i += 1;
        continue;
      }
      if (c === delimiter) {
        fields.push(current.trim());
        current = '';
        i += 1;
        continue;
      }
      current += c;
      i += 1;
      continue;
    }

    if (c === '"') {
      if (line[i + 1] === '"') {
        current += '"';
        i += 2;
        continue;
      }
      inQuotes = false;
      i += 1;
      continue;
    }

    current += c;
    i += 1;
  }

  fields.push(current.trim());
  return fields;
}

function toBoolean(value: string) {
  const trimmed = value.trim();
  if (!trimmed) {
    return false;
  }
  const lowered = trimmed.toLowerCase();
  if (lowered === 'true') {
    return true;
  }
  if (lowered === 'false') {
    return false;
  }
  return null;
}

function parseFavoriteValue(value: string) {
  const trimmed = value.trim();
  if (!trimmed) {
    return false;
  }
  const lowered = trimmed.toLowerCase();
  if (lowered === 'true' || lowered === '1' || lowered === 'yes' || lowered === 'y' || lowered === 'oui') {
    return true;
  }
  if (lowered === 'false' || lowered === '0' || lowered === 'no' || lowered === 'n' || lowered === 'non') {
    return false;
  }
  return null;
}

function normalizeHeaderToken(header: string) {
  const trimmed = header.trim();
  return trimmed === 'url' ? 'webLink' : trimmed;
}

function resolveCsvHeaderLayout(headers: string[]): CsvHeaderLayout | { kind: 'invalid'; errors: string[] } {
  const normalized = headers.map(normalizeHeaderToken);
  const joined = normalized.join(';');

  if (joined === CSV_EXPECTED_HEADERS.join(';')) {
    return { kind: 'canonical', sourceHeaders: CSV_EXPECTED_HEADERS };
  }

  if (joined === LEGACY_CSV_EXPECTED_HEADERS.join(';')) {
    return { kind: 'legacy', sourceHeaders: LEGACY_CSV_EXPECTED_HEADERS };
  }

  const errors: string[] = [];
  if (normalized.length !== CSV_EXPECTED_HEADERS.length) {
    errors.push(
      `Invalid header columns count. Expected ${CSV_EXPECTED_HEADERS.length}, got ${normalized.length}.`
    );
  } else {
    for (let i = 0; i < CSV_EXPECTED_HEADERS.length; i += 1) {
      if (normalized[i] !== CSV_EXPECTED_HEADERS[i]) {
        errors.push(
          `Invalid header at column ${i + 1}. Expected "${CSV_EXPECTED_HEADERS[i]}", got "${normalized[i]}".`
        );
      }
    }
  }

  if (
    normalized.length === LEGACY_CSV_EXPECTED_HEADERS.length &&
    joined !== LEGACY_CSV_EXPECTED_HEADERS.join(';')
  ) {
    errors.push(
      'Unknown header layout. Legacy export order is supported: id, createdAt, updatedAt, artist, album, title, genre, startTime, endTime, description, …'
    );
  }

  return { kind: 'invalid', errors };
}

function mapLegacyRowToCanonical(row: Record<LegacyExpectedHeader, string>): Record<ExpectedHeader, string> {
  return {
    id: row.id,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    artist: row.artist,
    title: row.title,
    description: row.description,
    startTime: row.startTime,
    endTime: row.endTime,
    album: row.album,
    genre: row.genre,
    trackNumber: row.trackNumber,
    duration: row.duration,
    tempo: row.tempo,
    label: row.label,
    year: row.year,
    isCompilation: row.isCompilation,
    isMix: row.isMix,
    favorite: row.favorite,
    webLink: row.webLink,
    comments: row.comments,
  };
}

function parseRequiredEpochMs(raw: string) {
  const trimmed = raw.trim();
  if (!trimmed) {
    return null;
  }
  const n = Number.parseInt(trimmed, 10);
  if (!Number.isFinite(n) || n < 0) {
    return null;
  }
  return n;
}

function parseOptionalEpochMs(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) {
    return null;
  }
  const n = Number.parseInt(trimmed, 10);
  if (!Number.isFinite(n) || n < 0) {
    return null;
  }
  return n;
}

function parseRowToCaptureValues(row: Record<CsvNoteFieldHeader, string>): CaptureFormValues {
  const values: CaptureFormValues = {
    ...INITIAL_CAPTURE_VALUES,
    artist: row.artist,
    album: row.album,
    title: row.title,
    genre: row.genre,
    startTime: row.startTime,
    endTime: row.endTime,
    description: row.description,
    year: row.year,
    duration: row.duration,
    trackNumber: row.trackNumber,
    tempo: row.tempo,
    label: row.label,
    webLink: row.webLink,
    comments: row.comments,
    isCompilation: false,
    isMix: false,
  };

  const isCompilation = toBoolean(row.isCompilation);
  const isMix = toBoolean(row.isMix);
  if (isCompilation !== null) {
    values.isCompilation = isCompilation;
  }
  if (isMix !== null) {
    values.isMix = isMix;
  }
  return values;
}

function toImportNote(
  values: CaptureFormValues,
  meta: { id: string; createdAt: number; updatedAt: number | null; isFavorite: boolean }
): ImportNoteInput {
  return {
    id: meta.id,
    createdAt: meta.createdAt,
    updatedAt: meta.updatedAt,
    artist: values.artist.trim(),
    album: values.album.trim(),
    title: values.title.trim(),
    genre: values.genre.trim(),
    startTime: normalizeTimeForStorage(values.startTime),
    endTime: normalizeTimeForStorage(values.endTime),
    description: values.description.trim(),
    year: values.year.trim(),
    duration: values.duration.trim() ? normalizeTimeForStorage(values.duration) : '',
    trackNumber: values.trackNumber.trim(),
    tempo: values.tempo.trim(),
    label: values.label.trim(),
    isCompilation: values.isCompilation,
    isMix: values.isMix,
    isFavorite: meta.isFavorite,
    webLink: values.webLink.trim(),
    comments: values.comments.trim(),
  };
}

export function validateCsvForStrictImport(rawContent: string): CsvImportValidationResult {
  const normalized = normalizeCsvContent(rawContent);
  const lines = normalized
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  if (lines.length < 2) {
    return { ok: false, errors: ['CSV must contain one header row and at least one data row.'] };
  }

  const delimiter = detectDelimiter(lines[0]);
  const headerCells = splitStrictCsvLine(lines[0], delimiter);
  const layout = resolveCsvHeaderLayout(headerCells);

  if (layout.kind === 'invalid') {
    return { ok: false, errors: layout.errors };
  }

  const { sourceHeaders } = layout;

  const notes: ImportNoteInput[] = [];
  const errors: string[] = [];
  const seenIds = new Set<string>();

  for (let lineIndex = 1; lineIndex < lines.length; lineIndex += 1) {
    const rawLine = lines[lineIndex];
    const values = splitStrictCsvLine(rawLine, delimiter);
    const csvLine = lineIndex + 1;

    if (values.length !== sourceHeaders.length) {
      errors.push(
        `Line ${csvLine}: invalid column count. Expected ${sourceHeaders.length}, got ${values.length}.`
      );
      continue;
    }

    const sourceRow = Object.fromEntries(
      sourceHeaders.map((header, index) => [header, values[index] ?? ''])
    );

    const fullRow: Record<ExpectedHeader, string> =
      layout.kind === 'legacy'
        ? mapLegacyRowToCanonical(sourceRow as Record<LegacyExpectedHeader, string>)
        : (sourceRow as Record<ExpectedHeader, string>);

    const idRaw = fullRow.id.trim();
    let resolvedId: string;
    if (!idRaw) {
      resolvedId = newNoteUuid();
    } else if (!isValidNoteUuid(idRaw)) {
      errors.push(`Line ${csvLine}: "id" must be a UUID v4 (or empty to auto-generate).`);
      continue;
    } else {
      resolvedId = idRaw;
      const idKey = resolvedId.toLowerCase();
      if (seenIds.has(idKey)) {
        errors.push(`Line ${csvLine}: duplicate "id" ${resolvedId} in this file.`);
        continue;
      }
      seenIds.add(idKey);
    }

    const createdAt = parseRequiredEpochMs(fullRow.createdAt);
    if (createdAt === null) {
      errors.push(`Line ${csvLine}: "createdAt" must be a non-negative integer (Unix epoch milliseconds).`);
      continue;
    }

    const updatedAtRaw = fullRow.updatedAt.trim();
    let updatedAt: number | null = null;
    if (updatedAtRaw.length > 0) {
      const parsedUpdated = parseOptionalEpochMs(fullRow.updatedAt);
      if (parsedUpdated === null) {
        errors.push(`Line ${csvLine}: "updatedAt" must be empty or a non-negative integer (epoch milliseconds).`);
        continue;
      }
      updatedAt = parsedUpdated;
    }

    const noteRow = Object.fromEntries(
      CSV_NOTE_FIELD_HEADERS.map((header) => [header, fullRow[header]])
    ) as Record<CsvNoteFieldHeader, string>;

    const isCompilation = toBoolean(noteRow.isCompilation);
    const isMix = toBoolean(noteRow.isMix);
    if (isCompilation === null) {
      errors.push(`Line ${csvLine}: "isCompilation" must be "true", "false", or empty (defaults to false).`);
    }
    if (isMix === null) {
      errors.push(`Line ${csvLine}: "isMix" must be "true", "false", or empty (defaults to false).`);
    }
    if (isCompilation === null || isMix === null) {
      continue;
    }

    const isFavorite = parseFavoriteValue(noteRow.favorite);
    if (isFavorite === null) {
      errors.push(`Line ${csvLine}: "favorite" must be one of true/false/1/0/yes/no.`);
      continue;
    }

    const captureValues = parseRowToCaptureValues(noteRow);
    const validationErrors = validateCaptureForm(captureValues);

    if (Object.keys(validationErrors).length > 0) {
      for (const [field, message] of Object.entries(validationErrors)) {
        errors.push(`Line ${csvLine}: ${field} - ${message}`);
      }
      continue;
    }

    notes.push(
      toImportNote(captureValues, {
        id: resolvedId,
        createdAt,
        updatedAt,
        isFavorite,
      })
    );
  }

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  return { ok: true, notes, totalRows: notes.length };
}

export function buildNoteDuplicateKey(note: Pick<
  NewNoteInput,
  'artist' | 'album' | 'title' | 'startTime' | 'endTime' | 'description'
>) {
  return [
    note.artist.trim().toLowerCase(),
    note.album.trim().toLowerCase(),
    note.title.trim().toLowerCase(),
    normalizeTimeForStorage(note.startTime),
    normalizeTimeForStorage(note.endTime),
    note.description.trim().toLowerCase(),
  ].join('::');
}
