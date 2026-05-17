import type { AppLocale } from '@/i18n/types';

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function formatLocalCalendarDateFromDate(d: Date): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

/**
 * Local wall-clock for note UI: `YYYY-MM-DD` + locale separator + `HH:mm` (24-hour).
 */
export function formatLocalNoteDateTime(timestamp: number, locale: AppLocale = 'en'): string {
  const d = new Date(timestamp);
  const separator = locale === 'fr' ? ' à ' : ' at ';
  return `${formatLocalCalendarDateFromDate(d)}${separator}${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}
