import { createContext, type RefObject } from 'react';

/**
 * TEMP (FR/EN QA): live scroll offset for the nearest `ScreenScrollLayout`.
 * Removed together with `temp-locale-toggle.ts`.
 */
export const TempScreenScrollOffsetContext = createContext<RefObject<number> | null>(null);

let pendingLocaleScrollRestoreY: number | null = null;

export function setPendingLocaleScrollRestoreY(y: number) {
  pendingLocaleScrollRestoreY = y;
}

export function consumePendingLocaleScrollRestoreY(): number | null {
  const y = pendingLocaleScrollRestoreY;
  pendingLocaleScrollRestoreY = null;
  return y;
}
