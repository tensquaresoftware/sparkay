import { useMemo } from 'react';
import type { TextInputProps } from 'react-native';

import { useMainColor } from '@/hooks/use-main-color';

/**
 * Cursor and selection tint using the darker accent derivative (`mainColorBorder`: accent mixed toward black in palette derivation).
 */
export function useMainColorTextInputCaretProps(): Pick<
  TextInputProps,
  'selectionColor' | 'cursorColor' | 'selectionHandleColor'
> {
  const palette = useMainColor();
  return useMemo(
    () => ({
      selectionColor: palette.mainColorBorder,
      cursorColor: palette.mainColorBorder,
      selectionHandleColor: palette.mainColorBorder,
    }),
    [palette.mainColorBorder],
  );
}
