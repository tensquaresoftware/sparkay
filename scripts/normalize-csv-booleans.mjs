/**
 * Fills empty isCompilation / isMix / favorite cells with "false" in strict CSV fixtures.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CSV_DIR = path.join(__dirname, '../tests/fixtures/csv');

const BOOLEAN_HEADERS = new Set(['isCompilation', 'isMix', 'favorite']);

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

function processFile(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8').replace(/^\uFEFF/, '');
  const lines = raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n').filter((l) => l.length > 0);
  if (lines.length < 2) {
    return { file: path.basename(filePath), status: 'skipped' };
  }

  const delimiter = detectDelimiter(lines[0]);
  const headers = splitStrictCsvLine(lines[0], delimiter).map((h) => (h.trim() === 'url' ? 'webLink' : h.trim()));
  const boolIndexes = headers
    .map((header, index) => (BOOLEAN_HEADERS.has(header) ? index : -1))
    .filter((index) => index >= 0);

  if (boolIndexes.length === 0) {
    return { file: path.basename(filePath), status: 'no boolean columns' };
  }

  let filled = 0;
  const out = [lines[0]];

  for (let lineIndex = 1; lineIndex < lines.length; lineIndex += 1) {
    const fields = splitStrictCsvLine(lines[lineIndex], delimiter);
    for (const index of boolIndexes) {
      if (!(fields[index] ?? '').trim()) {
        fields[index] = 'false';
        filled += 1;
      }
    }
    out.push(fields.map(escapeCsvValue).join(delimiter));
  }

  if (filled > 0) {
    fs.writeFileSync(filePath, `${out.join('\n')}\n`);
  }

  return { file: path.basename(filePath), status: filled > 0 ? 'normalized' : 'ok', filled };
}

const results = [];
for (const name of fs.readdirSync(CSV_DIR).filter((f) => f.endsWith('.csv'))) {
  results.push(processFile(path.join(CSV_DIR, name)));
}
console.table(results);
