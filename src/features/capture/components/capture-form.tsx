import { useState } from 'react';
import { Alert, KeyboardTypeOptions, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Collapsible } from '@/components/ui/collapsible';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import type { useCaptureForm } from '@/features/capture/hooks/use-capture-form';

function Field({
  label,
  value,
  onChangeText,
  placeholder,
  multiline = false,
  error,
  keyboardType,
  labelColor,
  fieldId,
  onFieldFocusTarget,
  onFieldBlur,
  hideLabel = false,
  autoFocus = false,
}: {
  label: string;
  value: string;
  onChangeText: (next: string) => void;
  placeholder: string;
  multiline?: boolean;
  error?: string;
  keyboardType?: KeyboardTypeOptions;
  labelColor?: string;
  fieldId: string;
  onFieldFocusTarget?: (fieldId: string, target: number) => void;
  onFieldBlur?: (fieldId: string) => void;
  hideLabel?: boolean;
  autoFocus?: boolean;
}) {
  const theme = useTheme();
  const fieldBorderColor = theme.background === '#ffffff' ? '#B8BDC6' : theme.backgroundSelected;
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View style={styles.field}>
      {!hideLabel ? (
        <ThemedText type="smallBold" style={labelColor ? { color: labelColor } : undefined}>
          {label}
        </ThemedText>
      ) : null}
      <TextInput
        value={value}
        onChangeText={onChangeText}
        onFocus={(event) => {
          setIsFocused(true);
          onFieldFocusTarget?.(fieldId, event.nativeEvent.target);
        }}
        onBlur={() => {
          setIsFocused(false);
          onFieldBlur?.(fieldId);
        }}
        placeholder={isFocused ? '' : placeholder}
        placeholderTextColor="#A0A6AE"
        multiline={multiline}
        keyboardType={keyboardType}
        autoFocus={autoFocus}
        style={[
          styles.input,
          multiline && styles.inputMultiline,
          {
            color: theme.text,
            borderColor: error ? '#C83434' : fieldBorderColor,
            backgroundColor: theme.background,
          },
        ]}
      />
      {error ? (
        <ThemedText type="small" style={styles.errorText}>
          {error}
        </ThemedText>
      ) : null}
    </View>
  );
}

type CaptureFormController = ReturnType<typeof useCaptureForm>;

type CaptureFormProps = {
  form: CaptureFormController;
  onSave: () => void;
  onFieldFocusTarget?: (fieldId: string, target: number) => void;
};

const PRIMARY_ACCENT = '#FF6600';
const SECONDARY_ACCENT = '#FFE8D6';

function normalizeTimeInput(raw: string) {
  let next = '';
  let hasDigit = false;
  for (const char of raw) {
    if (/[0-9]/.test(char)) {
      next += char;
      hasDigit = true;
      continue;
    }
    if (char === ':') {
      if (!hasDigit) {
        continue;
      }
      next += ':';
      continue;
    }
    if (/[A-Za-zÀ-ÖØ-öø-ÿ]/.test(char)) {
      continue;
    }
    if (!hasDigit) {
      continue;
    }
    next += ':';
  }

  const collapsed = next.replace(/:{2,}/g, ':').replace(/^:+/, '');
  const segments = collapsed.split(':').slice(0, 3);
  return segments.join(':');
}

export function CaptureForm({ form, onSave, onFieldFocusTarget }: CaptureFormProps) {
  const theme = useTheme();
  const fieldBorderColor = theme.background === '#ffffff' ? '#B8BDC6' : theme.backgroundSelected;
  const {
    values,
    isSubmitted,
    setFieldValue,
    setFieldTouched,
    reset,
    canReset,
    canSave,
    touched,
    validationErrors,
  } = form;
  const disabledBackground = theme.backgroundSelected;
  const disabledText = theme.textSecondary;

  const displayedErrors: Partial<Record<keyof typeof values, string>> = {};
  for (const key of Object.keys(values) as (keyof typeof values)[]) {
    if (isSubmitted || touched[key]) {
      const next = validationErrors[key];
      if (next) {
        displayedErrors[key] = next;
      }
    }
  }

  function handleFieldBlur(fieldId: string) {
    setFieldTouched(fieldId as keyof typeof values);
  }

  function handleResetPress() {
    if (!canReset) {
      return;
    }

    Alert.alert(
      'Reset note?',
      'All unsaved changes will be lost.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Reset', style: 'destructive', onPress: () => reset() },
      ]
    );
  }

  return (
    <View style={styles.form}>
      <ThemedView type="backgroundElement" style={styles.trackInfoBlock}>
        <View style={styles.sectionHeaderBand}>
          <ThemedText type="smallBold" style={styles.sectionHeaderText}>
            TRACK INFO
          </ThemedText>
        </View>

        <Field
          fieldId="artist"
          label="Artist *"
          value={values.artist}
          onChangeText={(next) => setFieldValue('artist', next)}
          placeholder=""
          error={displayedErrors.artist}
          labelColor="#000000"
          onFieldFocusTarget={onFieldFocusTarget}
          onFieldBlur={handleFieldBlur}
          autoFocus
        />

        <Field
          fieldId="album"
          label="Album *"
          value={values.album}
          onChangeText={(next) => setFieldValue('album', next)}
          placeholder=""
          error={displayedErrors.album}
          labelColor="#000000"
          onFieldFocusTarget={onFieldFocusTarget}
          onFieldBlur={handleFieldBlur}
        />

        <Field
          fieldId="title"
          label="Title *"
          value={values.title}
          onChangeText={(next) => setFieldValue('title', next)}
          placeholder=""
          error={displayedErrors.title}
          labelColor="#000000"
          onFieldFocusTarget={onFieldFocusTarget}
          onFieldBlur={handleFieldBlur}
        />

        <Field
          fieldId="genre"
          label="Genre *"
          value={values.genre}
          onChangeText={(next) => setFieldValue('genre', next)}
          placeholder=""
          error={displayedErrors.genre}
          labelColor="#000000"
          onFieldFocusTarget={onFieldFocusTarget}
          onFieldBlur={handleFieldBlur}
        />
      </ThemedView>

      <ThemedView type="backgroundElement" style={styles.musicalEventBlock}>
        <View style={styles.sectionHeaderBand}>
          <ThemedText type="smallBold" style={styles.sectionHeaderText}>
            MUSICAL EVENT
          </ThemedText>
        </View>

        <Field
          fieldId="description"
          label="Description *"
          value={values.description}
          onChangeText={(next) => setFieldValue('description', next)}
          placeholder="Describe the musical event of interest in natural language, with enough detail to recall your intention..."
          multiline
          error={displayedErrors.description}
          labelColor="#000000"
          onFieldFocusTarget={onFieldFocusTarget}
          onFieldBlur={handleFieldBlur}
        />

        <View style={styles.timeRow}>
          <View style={styles.timeColumn}>
            <Field
              fieldId="startTime"
              label="Start Time *"
              value={values.startTime}
              onChangeText={(next) => setFieldValue('startTime', normalizeTimeInput(next))}
              placeholder="hh:mm:ss"
              error={displayedErrors.startTime}
              keyboardType="numbers-and-punctuation"
              labelColor="#000000"
              onFieldFocusTarget={onFieldFocusTarget}
              onFieldBlur={handleFieldBlur}
            />
          </View>
          <View style={styles.timeColumn}>
            <Field
              fieldId="endTime"
              label="End Time *"
              value={values.endTime}
              onChangeText={(next) => setFieldValue('endTime', normalizeTimeInput(next))}
              placeholder="hh:mm:ss"
              error={displayedErrors.endTime}
              keyboardType="numbers-and-punctuation"
              labelColor="#000000"
              onFieldFocusTarget={onFieldFocusTarget}
              onFieldBlur={handleFieldBlur}
            />
          </View>
        </View>
      </ThemedView>

      <Collapsible
        title="OPTIONAL DETAILS"
        indicator="radio"
        contentVariant="accent"
        contentDensity="compact">
        <View style={styles.optionalContent}>
          <Field
            fieldId="trackNumber"
            label="Track Number"
            value={values.trackNumber}
            onChangeText={(next) => setFieldValue('trackNumber', next)}
            placeholder=""
            keyboardType="number-pad"
            labelColor="#000000"
            onFieldFocusTarget={onFieldFocusTarget}
            onFieldBlur={handleFieldBlur}
            error={displayedErrors.trackNumber}
          />
          <Field
            fieldId="duration"
            label="Duration"
            value={values.duration}
            onChangeText={(next) => setFieldValue('duration', normalizeTimeInput(next))}
            placeholder="mm:ss or hh:mm:ss"
            error={displayedErrors.duration}
            keyboardType="numbers-and-punctuation"
            labelColor="#000000"
            onFieldFocusTarget={onFieldFocusTarget}
            onFieldBlur={handleFieldBlur}
          />
          <Field
            fieldId="tempo"
            label="Tempo (BPM)"
            value={values.tempo}
            onChangeText={(next) => setFieldValue('tempo', next)}
            placeholder=""
            keyboardType="number-pad"
            labelColor="#000000"
            onFieldFocusTarget={onFieldFocusTarget}
            onFieldBlur={handleFieldBlur}
            error={displayedErrors.tempo}
          />
          <Field
            fieldId="label"
            label="Label"
            value={values.label}
            onChangeText={(next) => setFieldValue('label', next)}
            placeholder=""
            labelColor="#000000"
            onFieldFocusTarget={onFieldFocusTarget}
            onFieldBlur={handleFieldBlur}
          />
          <Field
            fieldId="year"
            label="Year"
            value={values.year}
            onChangeText={(next) => setFieldValue('year', next)}
            placeholder="Example: 2025"
            keyboardType="number-pad"
            labelColor="#000000"
            onFieldFocusTarget={onFieldFocusTarget}
            onFieldBlur={handleFieldBlur}
            error={displayedErrors.year}
          />

          <View style={styles.field}>
            <ThemedText type="smallBold" style={styles.darkLabel}>
              Grouping
            </ThemedText>
            <View style={styles.checkboxRow}>
              <Pressable
                onPress={() => setFieldValue('isCompilation', !values.isCompilation)}
                style={({ pressed }) => [
                  styles.checkboxItem,
                  { borderColor: fieldBorderColor, opacity: pressed ? 0.75 : 1 },
                ]}>
                <View
                  style={[
                    styles.checkboxBox,
                    {
                      borderColor: fieldBorderColor,
                      backgroundColor: values.isCompilation ? theme.text : theme.background,
                    },
                  ]}
                />
                <ThemedText type="small" style={styles.darkLabel}>
                  Compilation
                </ThemedText>
              </Pressable>

              <Pressable
                onPress={() => setFieldValue('isMix', !values.isMix)}
                style={({ pressed }) => [
                  styles.checkboxItem,
                  { borderColor: fieldBorderColor, opacity: pressed ? 0.75 : 1 },
                ]}>
                <View
                  style={[
                    styles.checkboxBox,
                    {
                      borderColor: fieldBorderColor,
                      backgroundColor: values.isMix ? theme.text : theme.background,
                    },
                  ]}
                />
                <ThemedText type="small" style={styles.darkLabel}>
                  Mix
                </ThemedText>
              </Pressable>
            </View>
          </View>

          <Field
            fieldId="comments"
            label="Comments"
            value={values.comments}
            onChangeText={(next) => setFieldValue('comments', next)}
            placeholder="Any additional info"
            labelColor="#000000"
            onFieldFocusTarget={onFieldFocusTarget}
            onFieldBlur={handleFieldBlur}
          />
        </View>
      </Collapsible>

      <View style={styles.actions}>
        <Pressable
          onPress={onSave}
          disabled={!canSave}
          style={({ pressed }) => [
            styles.primaryButton,
            {
              backgroundColor: !canSave ? disabledBackground : pressed ? '#E55C00' : PRIMARY_ACCENT,
              opacity: !canSave ? 0.55 : 1,
            },
          ]}>
          <ThemedText
            style={[styles.primaryButtonText, { color: !canSave ? disabledText : '#FFFFFF' }]}>
            Save
          </ThemedText>
        </Pressable>

        <Pressable
          onPress={handleResetPress}
          disabled={!canReset}
          style={({ pressed }) => [
            styles.secondaryButton,
            {
              backgroundColor: !canReset
                ? disabledBackground
                : pressed
                  ? '#1A1A1A'
                  : '#000000',
              borderColor: !canReset ? disabledBackground : '#000000',
              opacity: !canReset ? 0.55 : 1,
            },
          ]}>
          <ThemedText type="default" style={{ color: !canReset ? disabledText : '#FFFFFF' }}>
            Reset
          </ThemedText>
        </Pressable>
      </View>

      {isSubmitted && Object.keys(validationErrors).length > 0 ? (
        <View style={styles.feedbackError}>
          <ThemedText type="small" style={styles.errorText}>
            Please fill all required fields before saving.
          </ThemedText>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: Spacing.three,
  },
  field: {
    gap: Spacing.one,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    minHeight: 36,
    paddingHorizontal: Spacing.three,
    paddingVertical: 4,
    fontSize: 15,
    lineHeight: 20,
  },
  inputMultiline: {
    minHeight: 56,
    textAlignVertical: 'top',
  },
  trackInfoBlock: {
    borderRadius: 14,
    overflow: 'hidden',
    paddingBottom: Spacing.two,
    paddingHorizontal: Spacing.two,
    paddingTop: Spacing.two,
    gap: Spacing.two,
    backgroundColor: SECONDARY_ACCENT,
    borderColor: PRIMARY_ACCENT,
    borderWidth: 1,
  },
  sectionHeaderBand: {
    backgroundColor: PRIMARY_ACCENT,
    marginHorizontal: -Spacing.two,
    marginTop: -Spacing.two,
    marginBottom: Spacing.one,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
  },
  sectionHeaderText: {
    color: '#FFFFFF',
  },
  musicalEventBlock: {
    borderRadius: 14,
    overflow: 'hidden',
    paddingBottom: Spacing.two,
    paddingHorizontal: Spacing.two,
    paddingTop: Spacing.two,
    gap: Spacing.two,
    backgroundColor: SECONDARY_ACCENT,
    borderColor: PRIMARY_ACCENT,
    borderWidth: 1,
  },
  timeRow: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  timeColumn: {
    flex: 1,
  },
  optionalContent: {
    gap: Spacing.two,
  },
  checkboxRow: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  checkboxItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
  },
  checkboxBox: {
    width: 16,
    height: 16,
    borderRadius: 4,
    borderWidth: 1,
  },
  actions: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  primaryButton: {
    flex: 1,
    minHeight: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.three,
  },
  primaryButtonText: {
    fontWeight: 700,
  },
  secondaryButton: {
    flex: 1,
    minHeight: 44,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.three,
  },
  errorText: {
    color: '#C83434',
  },
  feedbackError: {
    borderRadius: 12,
    backgroundColor: '#FCE8E8',
    borderColor: '#C83434',
    borderWidth: 1,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
  },
  darkLabel: {
    color: '#000000',
  },
});
