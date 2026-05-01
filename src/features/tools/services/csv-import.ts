import type { ImportNoteInput, NewNoteInput } from '@/data/db/notes-db';
import {
  INITIAL_CAPTURE_VALUES,
  type CaptureFormValues,
  validateCaptureForm,
} from '@/features/capture/validation/capture-schema';

const EXPECTED_HEADERS = [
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

type ExpectedHeader = (typeof EXPECTED_HEADERS)[number];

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

function splitLine(line: string, delimiter: string) {
  return line.split(delimiter).map((value) => value.trim());
}

function toBoolean(value: string) {
  const lowered = value.toLowerCase();
  if (lowered === 'true') {
    return true;
  }
  if (lowered === 'false') {
    return false;
  }
  return null;
}

function parseFavoriteValue(value: string) {
  const lowered = value.trim().toLowerCase();
  if (lowered === 'true' || lowered === '1' || lowered === 'yes' || lowered === 'y' || lowered === 'oui') {
    return true;
  }
  if (lowered === 'false' || lowered === '0' || lowered === 'no' || lowered === 'n' || lowered === 'non') {
    return false;
  }
  return null;
}

function parseRowToCaptureValues(row: Record<ExpectedHeader, string>): CaptureFormValues {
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

function toImportNote(values: CaptureFormValues, isFavorite: boolean): ImportNoteInput {
  return {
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
    isFavorite,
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
  const headers = splitLine(lines[0], delimiter);

  if (headers.length !== EXPECTED_HEADERS.length) {
    return {
      ok: false,
      errors: [`Invalid header columns count. Expected ${EXPECTED_HEADERS.length}, got ${headers.length}.`],
    };
  }

  for (let i = 0; i < EXPECTED_HEADERS.length; i += 1) {
    if (headers[i] !== EXPECTED_HEADERS[i]) {
      return {
        ok: false,
        errors: [
          `Invalid header at column ${i + 1}. Expected "${EXPECTED_HEADERS[i]}", got "${headers[i]}".`,
        ],
      };
    }
  }

  const notes: ImportNoteInput[] = [];
  const errors: string[] = [];

  for (let lineIndex = 1; lineIndex < lines.length; lineIndex += 1) {
    const rawLine = lines[lineIndex];
    const values = splitLine(rawLine, delimiter);
    const csvLine = lineIndex + 1;

    if (values.length !== EXPECTED_HEADERS.length) {
      errors.push(
        `Line ${csvLine}: invalid column count. Expected ${EXPECTED_HEADERS.length}, got ${values.length}.`
      );
      continue;
    }

    const row = Object.fromEntries(
      EXPECTED_HEADERS.map((header, index) => [header, values[index]])
    ) as Record<ExpectedHeader, string>;

    const isCompilation = toBoolean(row.isCompilation);
    const isMix = toBoolean(row.isMix);
    if (isCompilation === null) {
      errors.push(`Line ${csvLine}: "isCompilation" must be "true" or "false".`);
    }
    if (isMix === null) {
      errors.push(`Line ${csvLine}: "isMix" must be "true" or "false".`);
    }
    if (isCompilation === null || isMix === null) {
      continue;
    }

    const isFavorite = parseFavoriteValue(row.favorite);
    if (isFavorite === null) {
      errors.push(`Line ${csvLine}: "favorite" must be one of true/false/1/0/yes/no.`);
      continue;
    }

    const captureValues = parseRowToCaptureValues(row);
    const validationErrors = validateCaptureForm(captureValues);

    if (Object.keys(validationErrors).length > 0) {
      for (const [field, message] of Object.entries(validationErrors)) {
        errors.push(`Line ${csvLine}: ${field} - ${message}`);
      }
      continue;
    }

    notes.push(toImportNote(captureValues, isFavorite));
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
