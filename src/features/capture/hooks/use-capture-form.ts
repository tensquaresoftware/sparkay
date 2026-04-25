import { useMemo, useState } from 'react';

import {
  type CaptureFormErrors,
  type CaptureFormValues,
  INITIAL_CAPTURE_VALUES,
  validateCaptureForm,
} from '@/features/capture/validation/capture-schema';

export function useCaptureForm() {
  const [values, setValues] = useState<CaptureFormValues>(INITIAL_CAPTURE_VALUES);
  const [errors, setErrors] = useState<CaptureFormErrors>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isDirty, setIsDirty] = useState(false);

  function setFieldValue<K extends keyof CaptureFormValues>(field: K, value: CaptureFormValues[K]) {
    setValues((prev) => ({ ...prev, [field]: value }));
    setIsSaved(false);
    setIsDirty(true);
  }

  function submit() {
    const nextErrors = validateCaptureForm(values);
    setErrors(nextErrors);
    setIsSubmitted(true);
    const hasError = Object.keys(nextErrors).length > 0;
    setIsSaved(!hasError);
    if (!hasError) {
      setIsDirty(false);
    }
    return !hasError;
  }

  function reset() {
    setValues(INITIAL_CAPTURE_VALUES);
    setErrors({});
    setIsSubmitted(false);
    setIsSaved(false);
    setIsDirty(false);
  }

  const canReset = useMemo(
    () => JSON.stringify(values) !== JSON.stringify(INITIAL_CAPTURE_VALUES),
    [values]
  );
  const canSave = useMemo(() => Object.keys(validateCaptureForm(values)).length === 0, [values]);
  const isValid = useMemo(() => Object.keys(errors).length === 0, [errors]);

  return {
    values,
    errors,
    isSubmitted,
    isSaved,
    isDirty,
    isValid,
    canSave,
    canReset,
    setFieldValue,
    submit,
    reset,
  };
}
