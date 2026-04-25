import { useState } from 'react';
import { KeyboardTypeOptions, Pressable, StyleSheet, TextInput, View } from 'react-native';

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
}) {
  const theme = useTheme();
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View style={styles.field}>
      <ThemedText type="smallBold" style={labelColor ? { color: labelColor } : undefined}>
        {label}
      </ThemedText>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        onFocus={(event) => {
          setIsFocused(true);
          onFieldFocusTarget?.(fieldId, event.nativeEvent.target);
        }}
        onBlur={() => setIsFocused(false)}
        placeholder={isFocused ? '' : placeholder}
        placeholderTextColor="#A0A6AE"
        multiline={multiline}
        keyboardType={keyboardType}
        style={[
          styles.input,
          multiline && styles.inputMultiline,
          {
            color: theme.text,
            borderColor: error ? '#C83434' : theme.backgroundSelected,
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
  for (const char of raw) {
    if (/[0-9]/.test(char)) {
      next += char;
      continue;
    }
    if (char === ':') {
      next += ':';
      continue;
    }
    if (/[A-Za-zÀ-ÖØ-öø-ÿ]/.test(char)) {
      continue;
    }
    next += ':';
  }

  const collapsed = next.replace(/:{2,}/g, ':');
  const segments = collapsed.split(':').slice(0, 3);
  return segments.join(':');
}

export function CaptureForm({ form, onSave, onFieldFocusTarget }: CaptureFormProps) {
  const theme = useTheme();
  const { values, errors, isSubmitted, setFieldValue, reset, canReset, canSave } = form;
  const disabledBackground = theme.backgroundSelected;
  const disabledText = theme.textSecondary;

  return (
    <View style={styles.form}>
      <Field
        fieldId="artist"
        label="Artist *"
        value={values.artist}
        onChangeText={(next) => setFieldValue('artist', next)}
        placeholder=""
        error={errors.artist}
        onFieldFocusTarget={onFieldFocusTarget}
      />

      <Field
        fieldId="album"
        label="Album *"
        value={values.album}
        onChangeText={(next) => setFieldValue('album', next)}
        placeholder=""
        error={errors.album}
        onFieldFocusTarget={onFieldFocusTarget}
      />

      <Field
        fieldId="title"
        label="Title *"
        value={values.title}
        onChangeText={(next) => setFieldValue('title', next)}
        placeholder=""
        error={errors.title}
        onFieldFocusTarget={onFieldFocusTarget}
      />

      <Field
        fieldId="genre"
        label="Genre *"
        value={values.genre}
        onChangeText={(next) => setFieldValue('genre', next)}
        placeholder=""
        error={errors.genre}
        onFieldFocusTarget={onFieldFocusTarget}
      />

      <ThemedView type="backgroundElement" style={styles.musicalEventBlock}>
        <ThemedText type="smallBold" style={styles.musicalEventTitle}>
          Musical Event
        </ThemedText>
        <View style={styles.timeRow}>
          <View style={styles.timeColumn}>
            <Field
              fieldId="startTime"
              label="Start Time *"
              value={values.startTime}
              onChangeText={(next) => setFieldValue('startTime', normalizeTimeInput(next))}
              placeholder="hh:mm:ss"
              error={errors.startTime}
              keyboardType="numbers-and-punctuation"
              labelColor="#000000"
              onFieldFocusTarget={onFieldFocusTarget}
            />
          </View>
          <View style={styles.timeColumn}>
            <Field
              fieldId="endTime"
              label="End Time *"
              value={values.endTime}
              onChangeText={(next) => setFieldValue('endTime', normalizeTimeInput(next))}
              placeholder="hh:mm:ss"
              error={errors.endTime}
              keyboardType="numbers-and-punctuation"
              labelColor="#000000"
              onFieldFocusTarget={onFieldFocusTarget}
            />
          </View>
        </View>

        <Field
          fieldId="description"
          label="Description *"
          value={values.description}
          onChangeText={(next) => setFieldValue('description', next)}
          placeholder="Describe the musical event of interest in natural language, with enough detail to recall your intention..."
          multiline
          error={errors.description}
          labelColor="#000000"
          onFieldFocusTarget={onFieldFocusTarget}
        />
      </ThemedView>

      <Collapsible title="Optional Details">
        <View style={styles.optionalContent}>
          <Field
            fieldId="trackNumber"
            label="Track Number"
            value={values.trackNumber}
            onChangeText={(next) => setFieldValue('trackNumber', next)}
            placeholder=""
            keyboardType="number-pad"
            onFieldFocusTarget={onFieldFocusTarget}
          />
          <Field
            fieldId="duration"
            label="Duration"
            value={values.duration}
            onChangeText={(next) => setFieldValue('duration', normalizeTimeInput(next))}
            placeholder="mm:ss or hh:mm:ss"
            error={errors.duration}
            keyboardType="numbers-and-punctuation"
            onFieldFocusTarget={onFieldFocusTarget}
          />
          <Field
            fieldId="tempo"
            label="Tempo (BPM)"
            value={values.tempo}
            onChangeText={(next) => setFieldValue('tempo', next)}
            placeholder=""
            keyboardType="number-pad"
            onFieldFocusTarget={onFieldFocusTarget}
          />
          <Field
            fieldId="label"
            label="Label"
            value={values.label}
            onChangeText={(next) => setFieldValue('label', next)}
            placeholder=""
            onFieldFocusTarget={onFieldFocusTarget}
          />
          <Field
            fieldId="year"
            label="Year"
            value={values.year}
            onChangeText={(next) => setFieldValue('year', next)}
            placeholder="Example: 2025"
            keyboardType="number-pad"
            onFieldFocusTarget={onFieldFocusTarget}
          />

          <View style={styles.field}>
            <ThemedText type="smallBold">Grouping</ThemedText>
            <View style={styles.checkboxRow}>
              <Pressable
                onPress={() => setFieldValue('isCompilation', !values.isCompilation)}
                style={({ pressed }) => [
                  styles.checkboxItem,
                  { borderColor: theme.backgroundSelected, opacity: pressed ? 0.75 : 1 },
                ]}>
                <View
                  style={[
                    styles.checkboxBox,
                    {
                      borderColor: theme.backgroundSelected,
                      backgroundColor: values.isCompilation ? theme.text : theme.background,
                    },
                  ]}
                />
                <ThemedText type="small">Compilation</ThemedText>
              </Pressable>

              <Pressable
                onPress={() => setFieldValue('isMix', !values.isMix)}
                style={({ pressed }) => [
                  styles.checkboxItem,
                  { borderColor: theme.backgroundSelected, opacity: pressed ? 0.75 : 1 },
                ]}>
                <View
                  style={[
                    styles.checkboxBox,
                    {
                      borderColor: theme.backgroundSelected,
                      backgroundColor: values.isMix ? theme.text : theme.background,
                    },
                  ]}
                />
                <ThemedText type="small">Mix</ThemedText>
              </Pressable>
            </View>
          </View>

          <Field
            fieldId="comments"
            label="Comments"
            value={values.comments}
            onChangeText={(next) => setFieldValue('comments', next)}
            placeholder="Any additional info"
            onFieldFocusTarget={onFieldFocusTarget}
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
          onPress={reset}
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

      {isSubmitted && Object.keys(errors).length > 0 ? (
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
  musicalEventBlock: {
    borderRadius: 14,
    padding: Spacing.two,
    gap: Spacing.two,
    backgroundColor: SECONDARY_ACCENT,
    borderColor: PRIMARY_ACCENT,
    borderWidth: 2,
  },
  musicalEventTitle: {
    color: '#000000',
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
});
