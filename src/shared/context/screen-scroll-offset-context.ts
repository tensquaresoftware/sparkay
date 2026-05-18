import { createContext, type RefObject } from 'react';

/** Live scroll offset for the nearest `ScreenScrollLayout` (locale/theme/color changes). */
export const ScreenScrollOffsetContext = createContext<RefObject<number> | null>(null);

let pendingScrollRestoreY: number | null = null;

export function setPendingScrollRestoreY(y: number) {
  pendingScrollRestoreY = y;
}

export function consumePendingScrollRestoreY(): number | null {
  const y = pendingScrollRestoreY;
  pendingScrollRestoreY = null;
  return y;
}
