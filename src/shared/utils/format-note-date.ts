function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function formatLocalCalendarDateFromDate(d: Date): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

/**
 * Local wall-clock for note UI: `YYYY-MM-DD at HH:mm` (24-hour time).
 * Example: `2026-01-21 at 15:06`.
 */
export function formatLocalNoteDateTime(timestamp: number): string {
  const d = new Date(timestamp);
  return `${formatLocalCalendarDateFromDate(d)} at ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}
