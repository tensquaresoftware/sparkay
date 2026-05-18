import { File, Paths } from 'expo-file-system';
import { useSyncExternalStore } from 'react';

import { FIRST_INSTALL_SETTINGS } from '@/features/settings/constants/first-install-defaults';
import type { ColorSchemeName } from 'react-native';

export type ThemePreferenceMode = 'system' | 'light' | 'dark';

type ThemePreferenceState = {
  mode: ThemePreferenceMode;
  isHydrated: boolean;
};

const preferenceFile = new File(Paths.document, 'theme-preference.json');

const THEME_MODES = new Set<ThemePreferenceMode>(['system', 'light', 'dark']);

let state: ThemePreferenceState = {
  mode: FIRST_INSTALL_SETTINGS.themeMode,
  isHydrated: false,
};

const listeners = new Set<() => void>();
let hydratePromise: Promise<void> | null = null;

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return state;
}

function isThemePreferenceMode(value: string): value is ThemePreferenceMode {
  return THEME_MODES.has(value as ThemePreferenceMode);
}

export function resolveColorScheme(
  mode: ThemePreferenceMode,
  systemScheme: ColorSchemeName | null | undefined
): 'light' | 'dark' {
  if (mode === 'light') {
    return 'light';
  }
  if (mode === 'dark') {
    return 'dark';
  }
  return systemScheme === 'dark' ? 'dark' : 'light';
}

async function hydrateThemePreference() {
  if (hydratePromise) {
    return hydratePromise;
  }
  hydratePromise = (async () => {
    try {
      if (preferenceFile.exists) {
        const raw = await preferenceFile.text();
        const parsed = JSON.parse(raw) as { mode?: string };
        if (parsed.mode && isThemePreferenceMode(parsed.mode)) {
          state = { ...state, mode: parsed.mode };
        }
      }
    } catch {
      state = { ...state, mode: FIRST_INSTALL_SETTINGS.themeMode };
    } finally {
      if (!state.isHydrated) {
        state = { ...state, isHydrated: true };
      }
      emit();
    }
  })();
  return hydratePromise;
}

export function getThemePreferenceMode(): ThemePreferenceMode {
  return state.mode;
}

export function setThemePreferenceMode(mode: ThemePreferenceMode) {
  if (state.mode === mode) {
    return;
  }
  state = { ...state, mode };
  emit();
  void Promise.resolve(preferenceFile.write(JSON.stringify({ mode }))).catch(() => {
    // Keep UX responsive if persistence fails.
  });
}

export function useThemePreferenceMode(): ThemePreferenceMode {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  if (!snapshot.isHydrated) {
    void hydrateThemePreference();
  }
  return snapshot.mode;
}

void hydrateThemePreference();
