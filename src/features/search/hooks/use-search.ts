import { useMemo, useState } from 'react';

import type { RecentNote } from '@/features/home/store/recent-notes-store';
import { normalizeSearchableText, parseQuery } from '@/features/search/services/query-parser';

export function useSearch(notes: RecentNote[]) {
  const [query, setQuery] = useState('');

  const filteredNotes = useMemo(() => {
    const parsed = parseQuery(query);
    const hasTerms =
      parsed.requiredTerms.length > 0 ||
      parsed.excludedTerms.length > 0 ||
      parsed.optionalTerms.length > 0;

    if (!hasTerms) {
      return notes;
    }

    return notes.filter((note) => {
      const haystack = normalizeSearchableText(
        `${note.title} ${note.context} ${note.artist} ${note.album} ${note.genre} ${note.description} ${note.startTime} ${note.endTime}`
      );

      const hasAllRequired = parsed.requiredTerms.every((term) => haystack.includes(term));
      if (!hasAllRequired) {
        return false;
      }

      const hasExcluded = parsed.excludedTerms.some((term) => haystack.includes(term));
      if (hasExcluded) {
        return false;
      }

      if (parsed.optionalTerms.length === 0) {
        return true;
      }

      return parsed.optionalTerms.some((term) => haystack.includes(term));
    });
  }, [notes, query]);

  const hasQuery = query.trim().length > 0;
  const hasResults = filteredNotes.length > 0;

  return {
    query,
    setQuery,
    filteredNotes,
    hasQuery,
    hasResults,
  };
}
