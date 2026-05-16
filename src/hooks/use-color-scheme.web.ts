import { useEffect, useState } from 'react';
import { useColorScheme as useRNColorScheme } from 'react-native';

import {
  resolveColorScheme,
  useThemePreferenceMode,
} from '@/features/settings/store/theme-preference-store';

/**
 * To support static rendering, this value needs to be re-calculated on the client side for web.
 */
export function useColorScheme(): 'light' | 'dark' {
  const [hasHydrated, setHasHydrated] = useState(false);
  const systemScheme = useRNColorScheme();
  const mode = useThemePreferenceMode();

  useEffect(() => {
    setHasHydrated(true);
  }, []);

  if (!hasHydrated) {
    return 'light';
  }

  return resolveColorScheme(mode, systemScheme);
}
