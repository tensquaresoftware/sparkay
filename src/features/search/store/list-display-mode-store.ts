import { File, Paths } from 'expo-file-system';
import { useSyncExternalStore } from 'react';

export type ListDisplayMode = 'infinite' | 'pagination';

type ListDisplayModeState = {
  mode: ListDisplayMode;
  isHydrated: boolean;
};

const modeFile = new File(Paths.document, 'list-display-mode.json');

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
      if (modeFile.exists) {
        const raw = await modeFile.text();
        const parsed = JSON.parse(raw) as { mode?: string };
        if (parsed.mode && isListDisplayMode(parsed.mode) && parsed.mode !== state.mode) {
          state = { ...state, mode: parsed.mode };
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
  void Promise.resolve(modeFile.write(JSON.stringify({ mode }))).catch(() => {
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

