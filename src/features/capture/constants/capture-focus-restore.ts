/** Last focused capture field id (set on any field focus). */
let lastFocusedFieldId: string | null = null;

/** When true, next Capture tab focus restores `lastFocusedFieldId` (no default field focus otherwise). */
let restoreOnNextCaptureFocus = false;

export function setCaptureLastFocusedField(fieldId: string) {
  lastFocusedFieldId = fieldId;
}

/** Call before navigating to Help from Capture so Back restores the previous field. */
export function requestCaptureFocusRestoreOnReturn() {
  restoreOnNextCaptureFocus = true;
}

/** Returns the field to restore, or null when Capture should not auto-focus any field. */
export function consumeCaptureFocusRestore(): string | null {
  if (!restoreOnNextCaptureFocus) {
    return null;
  }
  restoreOnNextCaptureFocus = false;
  return lastFocusedFieldId;
}
