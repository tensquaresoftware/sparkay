import { View } from 'react-native';

import { UIColors } from '@/constants/theme';
import type { CaptureFieldBindings } from '@/features/capture/components/capture-bound-field';
import { CaptureFormActions } from '@/features/capture/components/capture-form-actions';
import {
  CaptureFormValidationBanner,
  CaptureMusicalEventSection,
  CaptureOptionalDetailsSection,
  CaptureTrackInfoSection,
} from '@/features/capture/components/capture-form-sections';
import { captureFormStyles as styles } from '@/features/capture/components/capture-form-styles';
import { useCaptureFormView } from '@/features/capture/hooks/use-capture-form-view';
import type { useCaptureForm } from '@/features/capture/hooks/use-capture-form';
import { useTranslation } from '@/i18n/use-translation';

type CaptureFormController = ReturnType<typeof useCaptureForm>;

type CaptureFormProps = {
  form: CaptureFormController;
  onSave: () => void;
  onFieldFocusTarget?: (fieldId: string, target: number) => void;
  optionalDetailsInitiallyOpen?: boolean;
};

export function CaptureForm({
  form,
  onSave,
  onFieldFocusTarget,
  optionalDetailsInitiallyOpen = false,
}: CaptureFormProps) {
  const { t } = useTranslation();
  const view = useCaptureFormView(form, t, onFieldFocusTarget, optionalDetailsInitiallyOpen);
  const bindings: CaptureFieldBindings = {
    values: form.values,
    displayedErrors: view.displayedErrors,
    setFieldValue: form.setFieldValue,
    onFieldFocusTarget,
    onFieldBlur: view.handleFieldBlur,
    getFieldInputRef: view.getFieldInputRef,
    autocompleteValues: view.autocompleteValues,
    labelColor: UIColors.neutral.black,
  };

  return (
    <View style={styles.form}>
      <CaptureTrackInfoSection bindings={bindings} />
      <CaptureMusicalEventSection bindings={bindings} />
      <CaptureOptionalDetailsSection
        bindings={bindings}
        form={form}
        open={view.optionalDetailsOpen}
        onOpenChange={view.setOptionalDetailsOpen}
      />
      <CaptureFormActions
        canReset={form.canReset}
        canSave={form.canSave}
        onReset={view.handleResetPress}
        onSave={onSave}
      />
      <CaptureFormValidationBanner
        isSubmitted={form.isSubmitted}
        hasErrors={Object.keys(form.validationErrors).length > 0}
      />
    </View>
  );
}
