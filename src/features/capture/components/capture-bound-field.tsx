import type { RefObject } from 'react';
import type { KeyboardTypeOptions, TextInput } from 'react-native';

import { CaptureField } from '@/features/capture/components/capture-field';
import type { CaptureAutocompleteValues } from '@/data/db/notes-db';
import type { useCaptureForm } from '@/features/capture/hooks/use-capture-form';
import { normalizeTimeInput } from '@/features/capture/utils/normalize-time-input';
import { useTranslation } from '@/i18n/use-translation';
import type { CaptureFormValues } from '@/features/capture/validation/capture-schema';

type CaptureFormController = ReturnType<typeof useCaptureForm>;
type CaptureStringField = {
  [K in keyof CaptureFormValues]: CaptureFormValues[K] extends string ? K : never;
}[keyof CaptureFormValues];

export type CaptureFieldBindings = {
  values: CaptureFormValues;
  displayedErrors: Partial<Record<keyof CaptureFormValues, string>>;
  setFieldValue: CaptureFormController['setFieldValue'];
  onFieldFocusTarget?: (fieldId: string, target: number) => void;
  onFieldBlur: (fieldId: string) => void;
  getFieldInputRef: (fieldId: string) => RefObject<TextInput | null>;
  autocompleteValues: CaptureAutocompleteValues;
  labelColor: string;
};

const AUTOCOMPLETE_BY_FIELD: Partial<Record<CaptureStringField, keyof CaptureAutocompleteValues>> = {
  artist: 'artists',
  title: 'titles',
  album: 'albums',
  genre: 'genres',
  duration: 'labels',
};

const TIME_FIELDS = new Set<CaptureStringField>(['startTime', 'endTime', 'duration']);
const ERROR_FIELDS = new Set<CaptureStringField>([
  'artist',
  'title',
  'description',
  'startTime',
  'endTime',
  'trackNumber',
  'duration',
  'tempo',
  'year',
  'webLink',
]);

type BoundFieldProps = {
  fieldId: CaptureStringField;
  bindings: CaptureFieldBindings;
  placeholder?: string;
  multiline?: boolean;
  keyboardType?: KeyboardTypeOptions;
};

export function CaptureBoundField({
  fieldId,
  bindings,
  placeholder = '',
  multiline = false,
  keyboardType,
}: BoundFieldProps) {
  const { t } = useTranslation();
  const autocompleteKey = AUTOCOMPLETE_BY_FIELD[fieldId];
  const suggestions = autocompleteKey ? bindings.autocompleteValues[autocompleteKey] : undefined;

  return (
    <CaptureField
      fieldId={fieldId}
      label={t(`capture.fields.${fieldId}`)}
      value={bindings.values[fieldId]}
      onChangeText={(next) =>
        bindings.setFieldValue(fieldId, TIME_FIELDS.has(fieldId) ? normalizeTimeInput(next) : next)
      }
      placeholder={placeholder}
      multiline={multiline}
      keyboardType={keyboardType}
      error={ERROR_FIELDS.has(fieldId) ? bindings.displayedErrors[fieldId] : undefined}
      labelColor={bindings.labelColor}
      onFieldFocusTarget={bindings.onFieldFocusTarget}
      onFieldBlur={bindings.onFieldBlur}
      inputRef={bindings.getFieldInputRef(fieldId)}
      suggestions={suggestions}
    />
  );
}
