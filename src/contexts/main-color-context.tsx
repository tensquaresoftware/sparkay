import React, { createContext, useContext, useMemo, type ReactNode } from 'react';

import {
  buildMainColorFeedback,
  buildMatchingNoteCardColors,
  DEFAULT_MAIN_COLOR_PALETTE,
  type MainColorFeedbackColors,
  type MainColorPalette,
  type MatchingNoteCardColors,
} from '@/constants/main-color-palettes';
import { useMainColorPalette } from '@/features/settings/store/main-color-preference-store';

const MainColorContext = createContext<MainColorPalette>(DEFAULT_MAIN_COLOR_PALETTE);

export function MainColorProvider({ children }: { children: ReactNode }) {
  const palette = useMainColorPalette();

  return <MainColorContext.Provider value={palette}>{children}</MainColorContext.Provider>;
}

export function useMainColor(): MainColorPalette {
  return useContext(MainColorContext);
}

export function useMatchingNoteCardColors(): MatchingNoteCardColors {
  const palette = useMainColor();
  return useMemo(() => buildMatchingNoteCardColors(palette), [palette]);
}

export function useMainColorFeedback(): MainColorFeedbackColors {
  const palette = useMainColor();
  return useMemo(() => buildMainColorFeedback(palette), [palette]);
}
