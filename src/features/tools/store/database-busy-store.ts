import { useSyncExternalStore } from 'react';

let isDatabaseBusy = false;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

export function setDatabaseBusyState(next: boolean) {
  if (isDatabaseBusy === next) {
    return;
  }
  isDatabaseBusy = next;
  emit();
}

export function useDatabaseBusy() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => isDatabaseBusy,
    () => isDatabaseBusy
  );
}
