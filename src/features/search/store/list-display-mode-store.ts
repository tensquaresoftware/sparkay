import { useSyncExternalStore } from 'react';

export type ListDisplayMode = 'infinite' | 'pagination';

type ListDisplayModeState = {
  mode: ListDisplayMode;
};

let state: ListDisplayModeState = { mode: 'infinite' };
const listeners = new Set<() => void>();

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

export function setListDisplayMode(mode: ListDisplayMode) {
  if (state.mode === mode) {
    return;
  }
  state = { mode };
  emit();
}

export function toggleListDisplayMode() {
  setListDisplayMode(state.mode === 'infinite' ? 'pagination' : 'infinite');
}

export function useListDisplayMode() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  return snapshot.mode;
}

