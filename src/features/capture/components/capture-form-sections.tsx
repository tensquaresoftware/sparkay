import { View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Collapsible } from '@/components/ui/collapsible';
import { Colors } from '@/constants/theme';
import {
  CaptureBoundField,
  type CaptureFieldBindings,
} from '@/features/capture/components/capture-bound-field';
import { CaptureGroupingRow } from '@/features/capture/components/capture-grouping-row';
import { captureFormStyles as styles } from '@/features/capture/components/capture-form-styles';
import { useMainColor } from '@/hooks/use-main-color';
import { useTheme } from '@/hooks/use-theme';
import { useTranslation } from '@/i18n/use-translation';
import type { useCaptureForm } from '@/features/capture/hooks/use-capture-form';

type CaptureFormController = ReturnType<typeof useCaptureForm>;

function CaptureSectionHeader({ title }: { title: string }) {
  const mainColor = useMainColor();
  return (
    <View style={[styles.sectionHeaderBand, { backgroundColor: mainColor.mainColor }]}>
      <ThemedText type="smallBold" style={styles.sectionHeaderText}>
        {title}
      </ThemedText>
    </View>
  );
}

function useAccentBlockStyle() {
  const theme = useTheme();
  const mainColor = useMainColor();
  const accentSurfaceColor =
    theme.background === Colors.dark.background ? mainColor.mainColorSurfaceDark : mainColor.mainColorSurface;
  return {
    backgroundColor: accentSurfaceColor,
    borderColor: mainColor.mainColor,
  };
}

export function CaptureTrackInfoSection({ bindings }: { bindings: CaptureFieldBindings }) {
  const { t } = useTranslation();
  const accentBlockStyle = useAccentBlockStyle();
  return (
    <ThemedView type="backgroundElement" style={[styles.trackInfoBlock, accentBlockStyle]}>
      <CaptureSectionHeader title={t('capture.trackInfo')} />
      <CaptureBoundField fieldId="artist" bindings={bindings} />
      <CaptureBoundField fieldId="title" bindings={bindings} />
    </ThemedView>
  );
}

export function CaptureMusicalEventSection({ bindings }: { bindings: CaptureFieldBindings }) {
  const { t } = useTranslation();
  const accentBlockStyle = useAccentBlockStyle();
  return (
    <ThemedView type="backgroundElement" style={[styles.musicalEventBlock, accentBlockStyle]}>
      <CaptureSectionHeader title={t('capture.musicalEvent')} />
      <CaptureBoundField
        fieldId="description"
        bindings={bindings}
        placeholder={t('capture.fields.descriptionPlaceholder')}
        multiline
      />
      <View style={styles.timeRow}>
        <View style={styles.timeColumn}>
          <CaptureBoundField
            fieldId="startTime"
            bindings={bindings}
            placeholder={t('capture.fields.timePlaceholder')}
            keyboardType="numbers-and-punctuation"
          />
        </View>
        <View style={styles.timeColumn}>
          <CaptureBoundField
            fieldId="endTime"
            bindings={bindings}
            placeholder={t('capture.fields.timePlaceholder')}
            keyboardType="numbers-and-punctuation"
          />
        </View>
      </View>
    </ThemedView>
  );
}

function CaptureOptionalFields({
  bindings,
  form,
}: {
  bindings: CaptureFieldBindings;
  form: CaptureFormController;
}) {
  const { t } = useTranslation();
  return (
    <View style={styles.optionalContent}>
      <CaptureBoundField fieldId="album" bindings={bindings} />
      <CaptureBoundField fieldId="genre" bindings={bindings} />
      <CaptureBoundField fieldId="trackNumber" bindings={bindings} keyboardType="number-pad" />
      <CaptureBoundField
        fieldId="duration"
        bindings={bindings}
        placeholder={t('capture.fields.durationPlaceholder')}
        keyboardType="numbers-and-punctuation"
      />
      <CaptureBoundField fieldId="tempo" bindings={bindings} keyboardType="number-pad" />
      <CaptureBoundField fieldId="label" bindings={bindings} />
      <CaptureBoundField
        fieldId="year"
        bindings={bindings}
        placeholder={t('capture.fields.yearPlaceholder')}
        keyboardType="number-pad"
      />
      <CaptureGroupingRow
        isCompilation={form.values.isCompilation}
        isMix={form.values.isMix}
        onToggleCompilation={() => form.setFieldValue('isCompilation', !form.values.isCompilation)}
        onToggleMix={() => form.setFieldValue('isMix', !form.values.isMix)}
      />
      <CaptureBoundField
        fieldId="webLink"
        bindings={bindings}
        placeholder={t('capture.fields.webLinkPlaceholder')}
        keyboardType="url"
      />
      <CaptureBoundField
        fieldId="comments"
        bindings={bindings}
        placeholder={t('capture.fields.commentsPlaceholder')}
      />
    </View>
  );
}

export function CaptureOptionalDetailsSection({
  bindings,
  form,
  open,
  onOpenChange,
}: {
  bindings: CaptureFieldBindings;
  form: CaptureFormController;
  open: boolean;
  onOpenChange: (next: boolean) => void;
}) {
  const { t } = useTranslation();
  return (
    <Collapsible
      title={t('capture.optionalDetails')}
      indicator="radio"
      contentVariant="accent"
      contentDensity="compact"
      contentWidth="full"
      open={open}
      onOpenChange={onOpenChange}>
      <CaptureOptionalFields bindings={bindings} form={form} />
    </Collapsible>
  );
}

export function CaptureFormValidationBanner({
  isSubmitted,
  hasErrors,
}: {
  isSubmitted: boolean;
  hasErrors: boolean;
}) {
  const { t } = useTranslation();
  if (!isSubmitted || !hasErrors) {
    return null;
  }
  return (
    <View style={styles.feedbackError}>
      <ThemedText type="small" style={styles.errorText}>
        {t('capture.requiredBeforeSave')}
      </ThemedText>
    </View>
  );
}
