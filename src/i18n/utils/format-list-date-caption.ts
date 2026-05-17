import type { TranslateFn } from '@/i18n/translate';
import { formatLocalNoteDateTime } from '@/shared/utils/format-note-date';
import type { AppLocale } from '@/i18n/types';

export function formatListDateCaption(
  createdAt: number,
  updatedAt: number | null,
  t: TranslateFn,
  locale: AppLocale
): string {
  const formatted = formatLocalNoteDateTime(updatedAt ?? createdAt, locale);
  if (updatedAt == null) {
    return t('search.list.noteCreatedOn', { date: formatted });
  }
  return t('search.list.noteUpdatedOn', { date: formatted });
}
