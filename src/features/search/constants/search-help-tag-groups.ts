import type { SearchTagField } from '@/features/search/services/query-parser';

/**
 * Logical groupings for Help / search reference UI.
 * Must list every `SearchTagField` exactly once (compile-time check below).
 */
export const SEARCH_HELP_TAG_GROUPS: readonly {
  readonly category: string;
  readonly fields: readonly SearchTagField[];
}[] = [
  { category: 'Note dates', fields: ['noteYear', 'noteMonth', 'noteDate', 'noteDay'] },
  { category: 'Artist & release text', fields: ['artist', 'album', 'title', 'genre', 'description'] },
  { category: 'Event time', fields: ['startTime', 'endTime'] },
  { category: 'Track & catalog', fields: ['trackNumber', 'duration', 'tempo', 'label', 'releaseYear'] },
  { category: 'Flags', fields: ['isCompilation', 'isMix'] },
  { category: 'Comments', fields: ['comments'] },
] as const;

type GroupedField = (typeof SEARCH_HELP_TAG_GROUPS)[number]['fields'][number];

/** Compile-time guard: every parser field must appear in `SEARCH_HELP_TAG_GROUPS`. */
type MissingGroupedSearchFields = Exclude<SearchTagField, GroupedField>;
const _searchHelpTagGroupsCoverAllFields: MissingGroupedSearchFields extends never ? true : never = true;
void _searchHelpTagGroupsCoverAllFields;
