import { helpEn } from '@/i18n/help/content-en';
import type { HelpContent } from '@/i18n/help/types';
import type { SearchTagField } from '@/features/search/services/query-parser';

export function getSearchHelpTagGroups(help: HelpContent) {
  return help.sections.searchForNotes.subsections.filters.tagGroups;
}

type GroupedField = ReturnType<typeof getSearchHelpTagGroups>[number]['fields'][number];

/** Compile-time guard: every parser field must appear in help filter tag groups. */
type MissingGroupedSearchFields = Exclude<SearchTagField, GroupedField>;
const _searchHelpTagGroupsCoverAllFields: MissingGroupedSearchFields extends never ? true : never = true;
void _searchHelpTagGroupsCoverAllFields;

/** English tag groups (structural reference for tests and compile-time checks). */
export const SEARCH_HELP_TAG_GROUPS = getSearchHelpTagGroups(helpEn);
