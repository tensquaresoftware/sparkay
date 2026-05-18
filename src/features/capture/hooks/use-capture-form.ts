import { useMemo, useState } from 'react';

import {
  type CaptureFormErrors,
  type CaptureFormValues,
  INITIAL_CAPTURE_VALUES,
  validateCaptureForm,
} from '@/features/capture/validation/capture-schema';

export function useCaptureForm() {
  const [initialValues, setInitialValues] = useState<CaptureFormValues>(INITIAL_CAPTURE_VALUES);
  const [values, setValues] = useState<CaptureFormValues>(INITIAL_CAPTURE_VALUES);
  const [errors, setErrors] = useState<CaptureFormErrors>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [touched, setTouched] = useState<Partial<Record<keyof CaptureFormValues, boolean>>>({});

  function setFieldValue<K extends keyof CaptureFormValues>(field: K, value: CaptureFormValues[K]) {
    setValues((prev) => ({ ...prev, [field]: value }));
    setIsSaved(false);
    setIsDirty(true);
  }

  function setFieldTouched(field: keyof CaptureFormValues) {
    setTouched((prev) => ({ ...prev, [field]: true }));
  }

  const validationErrors = useMemo(() => validateCaptureForm(values), [values]);

  function submit() {
    const nextErrors = validationErrors;
    setErrors(nextErrors);
    setIsSubmitted(true);
    setTouched({
      artist: true,
      album: true,
      title: true,
      genre: true,
      startTime: true,
      endTime: true,
      description: true,
      trackNumber: true,
      duration: true,
      tempo: true,
      label: true,
      year: true,
      webLink: true,
      comments: true,
      isCompilation: true,
      isMix: true,
    });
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
    setIsDirty(JSON.stringify(initialValues) !== JSON.stringify(INITIAL_CAPTURE_VALUES));
    setTouched({});
  }

  function abandonEdits() {
    setValues(initialValues);
    setErrors({});
    setIsSubmitted(false);
    setIsSaved(false);
    setIsDirty(false);
    setTouched({});
  }

  function setInitialFormValues(nextValues: CaptureFormValues) {
    setInitialValues(nextValues);
    setValues(nextValues);
    setErrors({});
    setIsSubmitted(false);
    setIsSaved(false);
    setIsDirty(false);
    setTouched({});
  }

  const canReset = useMemo(
    () => JSON.stringify(values) !== JSON.stringify(INITIAL_CAPTURE_VALUES),
    [values]
  );
  const canSave = useMemo(() => Object.keys(validationErrors).length === 0, [validationErrors]);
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
    touched,
    validationErrors,
    setFieldValue,
    setFieldTouched,
    submit,
    reset,
    abandonEdits,
    setInitialFormValues,
  };
}
