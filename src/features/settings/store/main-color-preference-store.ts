import { File, Paths } from 'expo-file-system';
import { useSyncExternalStore } from 'react';

import {
  DEFAULT_MAIN_COLOR_PALETTE_ID,
  getMainColorPalette,
  isMainColorPaletteId,
  type MainColorPalette,
  type MainColorPaletteId,
} from '@/constants/main-color-palettes';

type MainColorPreferenceState = {
  paletteId: MainColorPaletteId;
  isHydrated: boolean;
};

const preferenceFile = new File(Paths.document, 'main-color-preference.json');

let state: MainColorPreferenceState = {
  paletteId: DEFAULT_MAIN_COLOR_PALETTE_ID,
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

async function hydrateMainColorPreference() {
  if (hydratePromise) {
    return hydratePromise;
  }
  hydratePromise = (async () => {
    try {
      if (preferenceFile.exists) {
        const raw = await preferenceFile.text();
        const parsed = JSON.parse(raw) as { paletteId?: string };
        if (parsed.paletteId && isMainColorPaletteId(parsed.paletteId)) {
          state = { ...state, paletteId: parsed.paletteId };
        }
      }
    } catch {
      // Keep default orange on read failure.
    } finally {
      if (!state.isHydrated) {
        state = { ...state, isHydrated: true };
      }
      emit();
    }
  })();
  return hydratePromise;
}

export function getActiveMainColorPalette(): MainColorPalette {
  return getMainColorPalette(state.paletteId);
}

export function getMainColorPaletteId(): MainColorPaletteId {
  return state.paletteId;
}

export function setMainColorPaletteId(paletteId: MainColorPaletteId) {
  if (state.paletteId === paletteId) {
    return;
  }
  state = { ...state, paletteId };
  emit();
  void Promise.resolve(preferenceFile.write(JSON.stringify({ paletteId }))).catch(() => {
    // Keep UX responsive if persistence fails.
  });
}

export function useMainColorPalette(): MainColorPalette {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  if (!snapshot.isHydrated) {
    void hydrateMainColorPreference();
  }
  return getMainColorPalette(snapshot.paletteId);
}

export function useMainColorPaletteId(): MainColorPaletteId {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  if (!snapshot.isHydrated) {
    void hydrateMainColorPreference();
  }
  return snapshot.paletteId;
}

export function useMainColorPreferenceHydrated() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  if (!snapshot.isHydrated) {
    void hydrateMainColorPreference();
  }
  return snapshot.isHydrated;
}

void hydrateMainColorPreference();
