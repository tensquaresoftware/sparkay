import { useMemo, useState } from 'react';

import { translateSearchWarnings } from '@/i18n/utils/translate-search-warnings';
import { useTranslation } from '@/i18n/use-translation';

import type { RecentNote } from '@/features/home/store/recent-notes-store';
import { useFavoriteNoteIds } from '@/features/notes/store/favorite-notes-store';
import {
  normalizeSearchableText,
  normalizeTimeTagValue,
  parseQuery,
  type SearchTagFilter,
} from '@/features/search/services/query-parser';

const EXACT_MATCH_TAG_FIELDS = new Set<SearchTagFilter['field']>([
  'isFavorite',
  'noteYear',
  'noteMonth',
  'noteDate',
  'noteDay',
  'startTime',
  'endTime',
  'trackNumber',
  'duration',
  'tempo',
  'releaseYear',
  'isCompilation',
  'isMix',
]);

function padDatePart(value: number) {
  return String(value).padStart(2, '0');
}

function getCreatedAtParts(timestamp: number) {
  const date = new Date(timestamp);
  const year = String(date.getFullYear());
  const month = padDatePart(date.getMonth() + 1);
  const day = padDatePart(date.getDate());

  return {
    year,
    month,
    date: `${year}-${month}-${day}`,
    yearMonth: `${year}-${month}`,
    day,
  };
}

function getFilterValue(note: RecentNote, filter: SearchTagFilter, favoriteNoteIds: ReadonlySet<string>) {
  const createdAt = getCreatedAtParts(note.createdAt);

  switch (filter.field) {
    case 'isFavorite':
      return favoriteNoteIds.has(note.id) ? 'y' : 'n';
    case 'noteYear':
      return createdAt.year;
    case 'noteMonth':
      return [createdAt.yearMonth, createdAt.month];
    case 'noteDate':
      return createdAt.date;
    case 'noteDay':
      return createdAt.day;
    case 'artist':
      return note.artist;
    case 'album':
      return note.album;
    case 'title':
      return note.noteTitle;
    case 'genre':
      return note.genre;
    case 'description':
      return note.description;
    case 'startTime':
      return note.startTime;
    case 'endTime':
      return note.endTime;
    case 'trackNumber':
      return note.trackNumber;
    case 'duration':
      return note.duration;
    case 'tempo':
      return note.tempo;
    case 'label':
      return note.label;
    case 'releaseYear':
      return note.year;
    case 'isCompilation':
      return note.isCompilation ? 'y' : 'n';
    case 'isMix':
      return note.isMix ? 'y' : 'n';
    case 'webLink':
      return note.webLink;
    case 'comments':
      return note.comments;
  }
}

function noteMatchesTagFilter(
  note: RecentNote,
  filter: SearchTagFilter,
  favoriteNoteIds: ReadonlySet<string>,
) {
  const rawValue = getFilterValue(note, filter, favoriteNoteIds);
  const values = Array.isArray(rawValue) ? rawValue : [rawValue];
  const isTimeField = filter.field === 'startTime' || filter.field === 'endTime';
  const normalizedValues = values.map((value) =>
    isTimeField ? normalizeTimeTagValue(value) : normalizeSearchableText(value),
  );
  const normalizedFilterValue = isTimeField ? normalizeTimeTagValue(filter.value) : filter.value;
  const matches = EXACT_MATCH_TAG_FIELDS.has(filter.field)
    ? normalizedValues.some((value) => value === normalizedFilterValue)
    : normalizedValues.some((value) => value.includes(filter.value));

  return filter.isExcluded ? !matches : matches;
}

export function useSearch(notes: RecentNote[]) {
  const { t } = useTranslation();
  const favoriteNoteIds = useFavoriteNoteIds();
  const [query, setQuery] = useState('');
  const parsed = useMemo(() => parseQuery(query), [query]);

  const filteredNotes = useMemo(() => {
    const hasTerms =
      parsed.requiredTerms.length > 0 ||
      parsed.excludedTerms.length > 0 ||
      parsed.optionalTerms.length > 0 ||
      parsed.tagFilters.length > 0;

    if (!hasTerms) {
      return notes;
    }

    return notes.filter((note) => {
      const haystack = note.searchableText;

      const hasAllRequired = parsed.requiredTerms.every((term) => haystack.includes(term));
      if (!hasAllRequired) {
        return false;
      }

      const hasExcluded = parsed.excludedTerms.some((term) => haystack.includes(term));
      if (hasExcluded) {
        return false;
      }

      const hasAllTagFilters = parsed.tagFilters.every((filter) =>
        noteMatchesTagFilter(note, filter, favoriteNoteIds),
      );
      if (!hasAllTagFilters) {
        return false;
      }

      if (parsed.optionalTerms.length === 0) {
        return true;
      }

      return parsed.optionalTerms.some((term) => haystack.includes(term));
    });
  }, [favoriteNoteIds, notes, parsed]);

  const hasQuery = query.trim().length > 0;
  const hasResults = filteredNotes.length > 0;
  const warnings = useMemo(
    () => translateSearchWarnings(parsed.warnings, t),
    [parsed.warnings, t]
  );

  return {
    query,
    setQuery,
    filteredNotes,
    hasQuery,
    hasResults,
    warnings,
  };
}
