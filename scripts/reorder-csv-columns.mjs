/**
 * Reorders strict CSV fixtures from legacy column order to capture-aligned order.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CSV_DIR = path.join(__dirname, '../tests/fixtures/csv');

const LEGACY_HEADERS = [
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
];

const EXPECTED_HEADERS = [
  'id',
  'createdAt',
  'updatedAt',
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
];

function detectDelimiter(headerLine) {
  const semicolons = headerLine.split(';').length - 1;
  const commas = headerLine.split(',').length - 1;
  return semicolons >= commas ? ';' : ',';
}

function splitStrictCsvLine(line, delimiter) {
  const fields = [];
  let current = '';
  let i = 0;
  let inQuotes = false;

  while (i < line.length) {
    const c = line[i];
    if (!inQuotes) {
      if (c === '"') {
        inQuotes = true;
        i += 1;
        continue;
      }
      if (c === delimiter) {
        fields.push(current);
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
  fields.push(current);
  return fields;
}

function escapeCsvValue(value) {
  if (value.includes(';') || value.includes('\n') || value.includes('"')) {
    return `"${value.replaceAll('"', '""')}"`;
  }
  return value;
}

function normalizeHeader(headers) {
  return headers.map((h) => (h.trim() === 'url' ? 'webLink' : h.trim()));
}

function processFile(filePath) {
  const lines = fs
    .readFileSync(filePath, 'utf8')
    .replace(/^\uFEFF/, '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .filter((line) => line.length > 0);

  const delimiter = detectDelimiter(lines[0]);
  let headers = normalizeHeader(splitStrictCsvLine(lines[0], delimiter));

  const sourceHeaders =
    headers.join(';') === EXPECTED_HEADERS.join(';')
      ? null
      : headers.join(';') === LEGACY_HEADERS.join(';')
        ? LEGACY_HEADERS
        : null;

  if (!sourceHeaders) {
    if (headers.join(';') === EXPECTED_HEADERS.join(';')) {
      return { file: path.basename(filePath), status: 'already ok' };
    }
    throw new Error(`${path.basename(filePath)}: unknown header layout`);
  }

  const out = [EXPECTED_HEADERS.join(delimiter)];
  for (let i = 1; i < lines.length; i++) {
    const fields = splitStrictCsvLine(lines[i], delimiter);
    if (fields.length !== sourceHeaders.length) {
      throw new Error(
        `${path.basename(filePath)} line ${i + 1}: ${fields.length} cols, expected ${sourceHeaders.length}`
      );
    }
    const row = Object.fromEntries(sourceHeaders.map((key, idx) => [key, fields[idx] ?? '']));
    const rebuilt = EXPECTED_HEADERS.map((key) => escapeCsvValue(row[key] ?? '')).join(delimiter);
    out.push(rebuilt);
  }

  fs.writeFileSync(filePath, `${out.join('\n')}\n`);
  return { file: path.basename(filePath), status: 'reordered', rows: lines.length - 1 };
}

const results = [];
for (const name of fs.readdirSync(CSV_DIR).filter((f) => f.endsWith('.csv'))) {
  results.push(processFile(path.join(CSV_DIR, name)));
}
console.table(results);
