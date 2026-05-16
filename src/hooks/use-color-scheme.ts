import { useColorScheme as useRNColorScheme } from 'react-native';

import {
  resolveColorScheme,
  useThemePreferenceMode,
} from '@/features/settings/store/theme-preference-store';

export function useColorScheme(): 'light' | 'dark' {
  const systemScheme = useRNColorScheme();
  const mode = useThemePreferenceMode();
  return resolveColorScheme(mode, systemScheme);
}
