import { normalizeTimeForStorage } from '@/features/tools/services/csv-import';

export type SearchParseWarningCode =
  | 'unknownFilter'
  | 'invalidBooleanShort'
  | 'invalidBooleanLong'
  | 'invalidFilter'
  | 'unclosedQuote';

export type SearchParseWarning = {
  code: SearchParseWarningCode;
  rawAlias?: string;
};

export type ParsedQuery = {
  requiredTerms: string[];
  excludedTerms: string[];
  optionalTerms: string[];
  tagFilters: SearchTagFilter[];
  warnings: SearchParseWarning[];
};

export type SearchTagField =
  | 'isFavorite'
  | 'noteYear'
  | 'noteMonth'
  | 'noteDate'
  | 'noteDay'
  | 'artist'
  | 'album'
  | 'title'
  | 'genre'
  | 'description'
  | 'startTime'
  | 'endTime'
  | 'trackNumber'
  | 'duration'
  | 'tempo'
  | 'label'
  | 'releaseYear'
  | 'isCompilation'
  | 'isMix'
  | 'webLink'
  | 'comments';

export type SearchTagFilter = {
  field: SearchTagField;
  value: string;
  isExcluded: boolean;
};

const TIME_TAG_FIELDS = new Set<SearchTagField>(['startTime', 'endTime']);

const TAG_ALIASES: Record<string, SearchTagField> = {
  f: 'isFavorite',
  favorite: 'isFavorite',
  ny: 'noteYear',
  noteyear: 'noteYear',
  nm: 'noteMonth',
  notemonth: 'noteMonth',
  nd: 'noteDate',
  notedate: 'noteDate',
  nday: 'noteDay',
  noteday: 'noteDay',
  ar: 'artist',
  artist: 'artist',
  al: 'album',
  album: 'album',
  t: 'title',
  title: 'title',
  g: 'genre',
  genre: 'genre',
  ed: 'description',
  eventdesc: 'description',
  es: 'startTime',
  eventstart: 'startTime',
  ee: 'endTime',
  eventend: 'endTime',
  n: 'trackNumber',
  tracknum: 'trackNumber',
  d: 'duration',
  duration: 'duration',
  bpm: 'tempo',
  tempo: 'tempo',
  l: 'label',
  label: 'label',
  y: 'releaseYear',
  year: 'releaseYear',
  c: 'isCompilation',
  compilation: 'isCompilation',
  m: 'isMix',
  mix: 'isMix',
  w: 'webLink',
  weblink: 'webLink',
  com: 'comments',
  comment: 'comments',
};

function normalizeText(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function normalizeTagFilterValue(field: SearchTagField, rawValue: string) {
  if (TIME_TAG_FIELDS.has(field)) {
    return normalizeSearchableText(normalizeTimeForStorage(rawValue.trim()));
  }
  return normalizeText(rawValue);
}

function tokenizeQuery(rawQuery: string): { tokens: string[]; unclosedQuote: boolean } {
  const tokens: string[] = [];
  let current = '';
  let isQuoted = false;

  for (const char of rawQuery) {
    if (char === '"') {
      isQuoted = !isQuoted;
      continue;
    }
    if (/\s/.test(char) && !isQuoted) {
      if (current.trim()) {
        tokens.push(current.trim());
      }
      current = '';
      continue;
    }
    current += char;
  }

  if (current.trim()) {
    tokens.push(current.trim());
  }

  return { tokens, unclosedQuote: isQuoted };
}

/** Only warn when the user typed non-whitespace after the last opening `"` without closing it. */
function shouldWarnUnclosedQuote(rawQuery: string, unclosedQuote: boolean): boolean {
  if (!unclosedQuote) {
    return false;
  }
  const lastIdx = rawQuery.lastIndexOf('"');
  if (lastIdx < 0) {
    return false;
  }
  return rawQuery.slice(lastIdx + 1).trim().length > 0;
}

function splitTagToken(token: string) {
  const operator = token.startsWith('+') || token.startsWith('-') ? token[0] : '';
  const body = operator ? token.slice(1) : token;
  const separatorIndex = body.indexOf(':');
  if (separatorIndex <= 0) {
    return null;
  }

  const rawAlias = body.slice(0, separatorIndex);
  if (!/^[a-z][a-z0-9]*$/i.test(rawAlias)) {
    return null;
  }

  return {
    alias: normalizeText(rawAlias),
    rawAlias,
    rawValue: body.slice(separatorIndex + 1),
    isExcluded: operator === '-',
  };
}

export function parseQuery(rawQuery: string): ParsedQuery {
  const { tokens, unclosedQuote } = tokenizeQuery(rawQuery);
  const requiredTerms: string[] = [];
  const excludedTerms: string[] = [];
  const optionalTerms: string[] = [];
  const tagFilters: SearchTagFilter[] = [];
  const warnings: SearchParseWarning[] = [];

  for (const token of tokens) {
    const tagToken = splitTagToken(token);
    if (tagToken) {
      const field = TAG_ALIASES[tagToken.alias];
      if (!field) {
        warnings.push({ code: 'unknownFilter', rawAlias: tagToken.rawAlias });
        continue;
      }

      const value = normalizeTagFilterValue(field, tagToken.rawValue);
      if (!value) {
        // Incomplete tag (e.g. "ar:" while typing); ignore until value is present.
        continue;
      }

      if (field === 'isCompilation' || field === 'isMix' || field === 'isFavorite') {
        const shortAlias = tagToken.alias === 'c' || tagToken.alias === 'm' || tagToken.alias === 'f';
        const longAlias =
          tagToken.alias === 'compilation' || tagToken.alias === 'mix' || tagToken.alias === 'favorite';
        let boolToken: 'y' | 'n' | null = null;
        if (shortAlias) {
          if (value === 'y' || value === 'n') {
            boolToken = value;
          } else {
            warnings.push({ code: 'invalidBooleanShort', rawAlias: tagToken.rawAlias });
            continue;
          }
        } else if (longAlias) {
          if (value === 'yes' || value === 'no') {
            boolToken = value === 'yes' ? 'y' : 'n';
          } else {
            warnings.push({ code: 'invalidBooleanLong', rawAlias: tagToken.rawAlias });
            continue;
          }
        } else {
          warnings.push({ code: 'invalidFilter', rawAlias: tagToken.rawAlias });
          continue;
        }
        tagFilters.push({ field, value: boolToken, isExcluded: tagToken.isExcluded });
        continue;
      }

      tagFilters.push({ field, value, isExcluded: tagToken.isExcluded });
      continue;
    }

    const normalizedToken = normalizeText(token);
    if (normalizedToken.startsWith('+') && normalizedToken.length > 1) {
      requiredTerms.push(normalizedToken.slice(1));
      continue;
    }
    if (normalizedToken.startsWith('-') && normalizedToken.length > 1) {
      excludedTerms.push(normalizedToken.slice(1));
      continue;
    }
    optionalTerms.push(normalizedToken);
  }

  if (shouldWarnUnclosedQuote(rawQuery, unclosedQuote)) {
    warnings.unshift({ code: 'unclosedQuote' });
  }

  return { requiredTerms, excludedTerms, optionalTerms, tagFilters, warnings };
}

let searchTagAliasesByFieldCache: ReadonlyMap<SearchTagField, readonly string[]> | null = null;

/** Aliases accepted in queries for each structured field (sync with Help / search reference). */
export function getSearchTagAliasesByField(): ReadonlyMap<SearchTagField, readonly string[]> {
  if (searchTagAliasesByFieldCache) {
    return searchTagAliasesByFieldCache;
  }
  const map = new Map<SearchTagField, string[]>();
  for (const [alias, field] of Object.entries(TAG_ALIASES) as [string, SearchTagField][]) {
    const list = map.get(field) ?? [];
    if (!list.includes(alias)) {
      list.push(alias);
    }
    map.set(field, list);
  }
  for (const list of map.values()) {
    list.sort((a, b) => a.length - b.length || a.localeCompare(b));
  }
  searchTagAliasesByFieldCache = map;
  return map;
}

export function normalizeSearchableText(value: string) {
  return normalizeText(value);
}

/** Canonical hh:mm:ss form for comparing start/end time tag filters (es, ee). */
export function normalizeTimeTagValue(value: string) {
  return normalizeSearchableText(normalizeTimeForStorage(value.trim()));
}
