import type { AppLocale } from '@/i18n/types';

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function formatLocalCalendarDateFromDate(d: Date, locale: AppLocale): string {
  const year = d.getFullYear();
  const month = pad2(d.getMonth() + 1);
  const day = pad2(d.getDate());
  if (locale === 'fr') {
    return `${day}/${month}/${year}`;
  }
  return `${year}-${month}-${day}`;
}

/**
 * Local wall-clock for note UI.
 * EN: `YYYY-MM-DD at HH:mm` (24-hour). FR: `DD/MM/YYYY à HH:mm`.
 */
export function formatLocalNoteDateTime(timestamp: number, locale: AppLocale = 'en'): string {
  const d = new Date(timestamp);
  const separator = locale === 'fr' ? ' à ' : ' at ';
  return `${formatLocalCalendarDateFromDate(d, locale)}${separator}${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}
