/**
 * Rebuilds webLink column in strict CSV fixtures using proper quoted-field parsing.
 * Fixes rows corrupted by naive ";"-split when url/webLink was first added.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CSV_DIR = path.join(__dirname, '../tests/fixtures/csv');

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

const WEB_LINK_SAMPLES = [
  '',
  'https://www.google.fr',
  'https://www.youtube.com',
  'https://open.spotify.com',
  'https://www.deezer.com',
  'https://soundcloud.com',
  'https://bandcamp.com',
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

function isHttpUrl(value) {
  return /^https?:\/\//i.test(value.trim());
}

function isBooleanToken(value) {
  return /^(true|false)$/i.test(value.trim());
}

function repairMisplacedWebLink(row) {
  const favorite = row.favorite ?? '';
  const webLink = row.webLink ?? '';
  const isMix = row.isMix ?? '';

  if (isHttpUrl(favorite)) {
    row.webLink = favorite.trim();
    row.favorite = isBooleanToken(webLink) ? webLink.trim().toLowerCase() : 'false';
    return;
  }

  if (isHttpUrl(isMix)) {
    row.webLink = isMix.trim();
    row.isMix = 'false';
    if (isBooleanToken(webLink)) {
      row.favorite = webLink.trim().toLowerCase();
    }
    return;
  }

  if (isBooleanToken(webLink) && !isHttpUrl(webLink)) {
    row.favorite = webLink.trim().toLowerCase();
    row.webLink = '';
  }
}

function normalizeHeader(headers) {
  return headers.map((h) => (h.trim() === 'url' ? 'webLink' : h.trim()));
}

function processFile(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8').replace(/^\uFEFF/, '');
  const normalized = raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const lines = normalized.split('\n').filter((line) => line.length > 0);
  if (lines.length < 2) {
    return { file: path.basename(filePath), skipped: true };
  }

  const delimiter = detectDelimiter(lines[0]);
  let headers = splitStrictCsvLine(lines[0], delimiter).map((h) => h.trim());
  headers = normalizeHeader(headers);

  if (headers.length !== EXPECTED_HEADERS.length) {
    throw new Error(
      `${path.basename(filePath)}: header count ${headers.length}, expected ${EXPECTED_HEADERS.length}`
    );
  }

  for (let i = 0; i < EXPECTED_HEADERS.length; i += 1) {
    if (headers[i] !== EXPECTED_HEADERS[i]) {
      throw new Error(
        `${path.basename(filePath)}: header[${i}] "${headers[i]}" !== "${EXPECTED_HEADERS[i]}"`
      );
    }
  }

  const out = [EXPECTED_HEADERS.join(delimiter)];
  let repaired = 0;
  let badWebLinkBefore = 0;

  for (let rowIndex = 1; rowIndex < lines.length; rowIndex += 1) {
    const fields = splitStrictCsvLine(lines[rowIndex], delimiter);
    if (fields.length !== EXPECTED_HEADERS.length) {
      throw new Error(
        `${path.basename(filePath)} line ${rowIndex + 1}: ${fields.length} columns, expected ${EXPECTED_HEADERS.length}`
      );
    }

    const row = Object.fromEntries(EXPECTED_HEADERS.map((key, idx) => [key, fields[idx] ?? '']));

    if (isBooleanToken(row.webLink)) {
      badWebLinkBefore += 1;
    }

    repairMisplacedWebLink(row);
    if (isBooleanToken(row.webLink)) {
      repaired += 1;
    }

    row.webLink = WEB_LINK_SAMPLES[rowIndex % WEB_LINK_SAMPLES.length];

    const rebuilt = EXPECTED_HEADERS.map((key) => escapeCsvValue(row[key] ?? '')).join(delimiter);
    out.push(rebuilt);
  }

  fs.writeFileSync(filePath, `${out.join('\n')}\n`);
  return {
    file: path.basename(filePath),
    rows: lines.length - 1,
    badWebLinkBefore,
    repaired,
  };
}

const results = [];
for (const name of fs.readdirSync(CSV_DIR).filter((f) => f.endsWith('.csv'))) {
  results.push(processFile(path.join(CSV_DIR, name)));
}

console.table(results);
