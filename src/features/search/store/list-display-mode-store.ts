import * as FileSystem from 'expo-file-system/legacy';
import { useSyncExternalStore } from 'react';

export type ListDisplayMode = 'infinite' | 'pagination';

type ListDisplayModeState = {
  mode: ListDisplayMode;
  isHydrated: boolean;
};

const MODE_FILE_URI = `${FileSystem.documentDirectory ?? ''}list-display-mode.json`;

let state: ListDisplayModeState = { mode: 'infinite', isHydrated: false };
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

function isListDisplayMode(value: string): value is ListDisplayMode {
  return value === 'infinite' || value === 'pagination';
}

async function hydrateListDisplayMode() {
  if (hydratePromise) {
    return hydratePromise;
  }
  hydratePromise = (async () => {
    try {
      if (FileSystem.documentDirectory) {
        const fileInfo = await FileSystem.getInfoAsync(MODE_FILE_URI);
        if (fileInfo.exists) {
          const raw = await FileSystem.readAsStringAsync(MODE_FILE_URI);
          const parsed = JSON.parse(raw) as { mode?: string };
          if (parsed.mode && isListDisplayMode(parsed.mode) && parsed.mode !== state.mode) {
            state = { ...state, mode: parsed.mode };
          }
        }
      }
    } catch {
      // Keep default fallback ("infinite") on read failure.
    } finally {
      if (!state.isHydrated) {
        state = { ...state, isHydrated: true };
      }
      emit();
    }
  })();
  return hydratePromise;
}

export function setListDisplayMode(mode: ListDisplayMode) {
  if (state.mode === mode) {
    return;
  }
  state = { ...state, mode };
  emit();
  if (!FileSystem.documentDirectory) {
    return;
  }
  void FileSystem.writeAsStringAsync(MODE_FILE_URI, JSON.stringify({ mode })).catch(() => {
    // Do not disrupt UI if persistence fails.
  });
}

export function toggleListDisplayMode() {
  setListDisplayMode(state.mode === 'infinite' ? 'pagination' : 'infinite');
}

export function useListDisplayMode() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  return snapshot.mode;
}

export function useListDisplayModeHydrated() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  return snapshot.isHydrated;
}

void hydrateListDisplayMode();

