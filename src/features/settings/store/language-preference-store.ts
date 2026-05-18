import { File, Paths } from 'expo-file-system';
import { useSyncExternalStore } from 'react';

import { resolveAppLocale } from '@/i18n/resolve-locale';
import { FIRST_INSTALL_SETTINGS } from '@/features/settings/constants/first-install-defaults';
import type { AppLocale, LanguagePreferenceMode } from '@/i18n/types';

type LanguagePreferenceState = {
  mode: LanguagePreferenceMode;
  isHydrated: boolean;
};

const preferenceFile = new File(Paths.document, 'language-preference.json');

const LANGUAGE_MODES = new Set<LanguagePreferenceMode>(['system', 'en', 'fr']);

let state: LanguagePreferenceState = {
  mode: FIRST_INSTALL_SETTINGS.languageMode,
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

function isLanguagePreferenceMode(value: string): value is LanguagePreferenceMode {
  return LANGUAGE_MODES.has(value as LanguagePreferenceMode);
}

async function hydrateLanguagePreference() {
  if (hydratePromise) {
    return hydratePromise;
  }
  hydratePromise = (async () => {
    try {
      if (preferenceFile.exists) {
        const raw = await preferenceFile.text();
        const parsed = JSON.parse(raw) as { mode?: string };
        if (parsed.mode && isLanguagePreferenceMode(parsed.mode)) {
          state = { ...state, mode: parsed.mode };
        }
      }
    } catch {
      state = { ...state, mode: FIRST_INSTALL_SETTINGS.languageMode };
    } finally {
      if (!state.isHydrated) {
        state = { ...state, isHydrated: true };
      }
      emit();
    }
  })();
  return hydratePromise;
}

export function getLanguagePreferenceMode(): LanguagePreferenceMode {
  return state.mode;
}

export function getActiveAppLocale(): AppLocale {
  return resolveAppLocale(state.mode);
}

export function setLanguagePreferenceMode(mode: LanguagePreferenceMode) {
  if (state.mode === mode) {
    return;
  }
  state = { ...state, mode };
  emit();
  void Promise.resolve(preferenceFile.write(JSON.stringify({ mode }))).catch(() => {
    // Keep UX responsive if persistence fails.
  });
}

export function useLanguagePreferenceMode(): LanguagePreferenceMode {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  if (!snapshot.isHydrated) {
    void hydrateLanguagePreference();
  }
  return snapshot.mode;
}

export function useActiveAppLocale(): AppLocale {
  const mode = useLanguagePreferenceMode();
  return resolveAppLocale(mode);
}

void hydrateLanguagePreference();
