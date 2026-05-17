import { useSyncExternalStore } from 'react';

export type CaptureFormGuard = {
  isDirty: boolean;
  isEditingExistingNote: boolean;
  abandonEdits: () => void;
};

const emptyGuard: CaptureFormGuard = {
  isDirty: false,
  isEditingExistingNote: false,
  abandonEdits: () => {},
};

let guard: CaptureFormGuard = emptyGuard;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

export function setCaptureFormGuard(next: CaptureFormGuard) {
  guard = next;
  emit();
}

export function clearCaptureFormGuard() {
  if (guard === emptyGuard) {
    return;
  }
  guard = emptyGuard;
  emit();
}

export function getCaptureFormGuardSnapshot(): CaptureFormGuard {
  return guard;
}

export function useCaptureFormGuardSnapshot(): CaptureFormGuard {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => guard,
    () => guard
  );
}
