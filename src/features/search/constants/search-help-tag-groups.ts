import type { SearchTagField } from '@/features/search/services/query-parser';

/**
 * Logical groupings for Help / search reference UI.
 * Must list every `SearchTagField` exactly once (compile-time check below).
 */
export const SEARCH_HELP_TAG_GROUPS: readonly {
  readonly category: string;
  readonly fields: readonly SearchTagField[];
  readonly intro?: string;
  /** When set with `intro`, show the note below the table instead of above. */
  readonly introAfterTable?: boolean;
}[] = [
  { category: 'MUSICAL WORK', fields: ['artist', 'album', 'title', 'genre'] },
  { category: 'MUSICAL EVENT', fields: ['description', 'startTime', 'endTime', 'comments'] },
  {
    category: 'TRACK INFOS',
    fields: ['trackNumber', 'duration', 'tempo', 'label', 'releaseYear', 'isCompilation', 'isMix'],
  },
  {
    category: 'NOTE DATES',
    intro: 'These filters apply to each note’s creation date.',
    introAfterTable: true,
    fields: ['noteDate', 'noteYear', 'noteMonth', 'noteDay'],
  },
] as const;

type GroupedField = (typeof SEARCH_HELP_TAG_GROUPS)[number]['fields'][number];

/** Compile-time guard: every parser field must appear in `SEARCH_HELP_TAG_GROUPS`. */
type MissingGroupedSearchFields = Exclude<SearchTagField, GroupedField>;
const _searchHelpTagGroupsCoverAllFields: MissingGroupedSearchFields extends never ? true : never = true;
void _searchHelpTagGroupsCoverAllFields;
