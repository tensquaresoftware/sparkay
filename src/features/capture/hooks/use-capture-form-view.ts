import { createRef, useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { Alert, type TextInput } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

import {
  getCaptureAutocompleteValues,
  type CaptureAutocompleteValues,
} from '@/data/db/notes-db';
import { consumeCaptureFocusRestore } from '@/features/capture/constants/capture-focus-restore';
import { focusCaptureFieldAfterInteractions } from '@/features/capture/utils/focus-capture-field';
import type { useCaptureForm } from '@/features/capture/hooks/use-capture-form';
import type { TranslateFn } from '@/i18n/translate';

type CaptureFormController = ReturnType<typeof useCaptureForm>;

const EMPTY_AUTOCOMPLETE_VALUES: CaptureAutocompleteValues = {
  artists: [],
  albums: [],
  titles: [],
  genres: [],
  labels: [],
};

function buildDisplayedErrors(form: CaptureFormController, t: TranslateFn) {
  const displayedErrors: Partial<Record<keyof typeof form.values, string>> = {};
  for (const key of Object.keys(form.values) as (keyof typeof form.values)[]) {
    if (form.isSubmitted || form.touched[key]) {
      const next = form.validationErrors[key];
      if (next) {
        displayedErrors[key] = t(next);
      }
    }
  }
  return displayedErrors;
}

function useCaptureAutocompleteValues() {
  const [autocompleteValues, setAutocompleteValues] =
    useState<CaptureAutocompleteValues>(EMPTY_AUTOCOMPLETE_VALUES);

  const reload = useCallback((isActive: () => boolean) => {
    void getCaptureAutocompleteValues().then((next) => {
      if (!isActive()) {
        return;
      }
      setAutocompleteValues(next);
    });
  }, []);

  useEffect(() => {
    let isActive = true;
    reload(() => isActive);
    return () => {
      isActive = false;
    };
  }, [reload]);

  return { autocompleteValues, reload };
}

function useCaptureFieldRefs() {
  const fieldInputRefs = useRef<Partial<Record<string, RefObject<TextInput | null>>>>({});
  return useCallback((fieldId: string): RefObject<TextInput | null> => {
    if (!fieldInputRefs.current[fieldId]) {
      fieldInputRefs.current[fieldId] = createRef<TextInput>();
    }
    return fieldInputRefs.current[fieldId]!;
  }, []);
}

function useCaptureFocusRestore(
  reload: (isActive: () => boolean) => void,
  getFieldInputRef: (fieldId: string) => RefObject<TextInput | null>,
  onFieldFocusTarget: ((fieldId: string, target: number) => void) | undefined,
) {
  useFocusEffect(
    useCallback(() => {
      let isActive = true;
      reload(() => isActive);
      const restoreFieldId = consumeCaptureFocusRestore();
      const cancelFocusTask =
        restoreFieldId !== null
          ? focusCaptureFieldAfterInteractions(
              restoreFieldId,
              () => isActive,
              () => getFieldInputRef(restoreFieldId).current,
              onFieldFocusTarget,
            )
          : undefined;
      return () => {
        isActive = false;
        cancelFocusTask?.();
      };
    }, [getFieldInputRef, onFieldFocusTarget, reload]),
  );
}

export function useCaptureFormView(
  form: CaptureFormController,
  t: TranslateFn,
  onFieldFocusTarget: ((fieldId: string, target: number) => void) | undefined,
  optionalDetailsInitiallyOpen: boolean,
) {
  const { autocompleteValues, reload } = useCaptureAutocompleteValues();
  const [optionalDetailsOpen, setOptionalDetailsOpen] = useState(optionalDetailsInitiallyOpen);
  const getFieldInputRef = useCaptureFieldRefs();
  useCaptureFocusRestore(reload, getFieldInputRef, onFieldFocusTarget);

  useEffect(() => {
    setOptionalDetailsOpen(optionalDetailsInitiallyOpen);
  }, [optionalDetailsInitiallyOpen]);

  function handleFieldBlur(fieldId: string) {
    form.setFieldTouched(fieldId as keyof typeof form.values);
  }

  function handleResetPress() {
    if (!form.canReset) {
      return;
    }
    Alert.alert(t('capture.resetTitle'), t('capture.resetMessage'), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('common.reset'), style: 'destructive', onPress: () => form.reset() },
    ]);
  }

  return {
    autocompleteValues,
    optionalDetailsOpen,
    setOptionalDetailsOpen,
    getFieldInputRef,
    handleFieldBlur,
    handleResetPress,
    displayedErrors: buildDisplayedErrors(form, t),
  };
}
