import {
  createRef,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type RefObject,
} from 'react';
import type { ViewStyle } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import {
  Alert,
  findNodeHandle,
  InteractionManager,
  KeyboardTypeOptions,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Collapsible } from '@/components/ui/collapsible';
import { Colors, Spacing, UIColors } from '@/constants/theme';
import { useMainColor } from '@/hooks/use-main-color';
import { useMainColorTextInputCaretProps } from '@/hooks/use-main-color-text-input-caret';
import {
  getCaptureAutocompleteValues,
  type CaptureAutocompleteValues,
} from '@/data/db/notes-db';
import { useTheme } from '@/hooks/use-theme';

import { consumeCaptureFocusRestore } from '@/features/capture/constants/capture-focus-restore';
import type { useCaptureForm } from '@/features/capture/hooks/use-capture-form';
import { useTranslation } from '@/i18n/use-translation';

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
  inputRef,
  suggestions = [],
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
  inputRef?: RefObject<TextInput | null>;
  suggestions?: string[];
}) {
  const { t } = useTranslation();
  const theme = useTheme();
  const mainColor = useMainColor();
  const textInputCaretProps = useMainColorTextInputCaretProps();
  const fieldBorderColor =
    theme.background === Colors.light.background ? UIColors.input.borderLight : theme.backgroundSelected;
  const [isFocused, setIsFocused] = useState(false);
  const interactingWithSuggestionsRef = useRef(false);

  const normalizedValue = useMemo(() => normalizeForAutocomplete(value), [value]);
  const visibleSuggestions = useMemo(() => {
    if (!isFocused || multiline || normalizedValue.length === 0) {
      return [];
    }
    return suggestions
      .filter((candidate) => normalizeForAutocomplete(candidate).startsWith(normalizedValue))
      .sort((a, b) => {
        const an = normalizeForAutocomplete(a);
        const bn = normalizeForAutocomplete(b);
        const aExact = an === normalizedValue ? 1 : 0;
        const bExact = bn === normalizedValue ? 1 : 0;
        if (aExact !== bExact) {
          return bExact - aExact;
        }
        if (a.length !== b.length) {
          return a.length - b.length;
        }
        return a.localeCompare(b);
      })
      .slice(0, 20);
  }, [isFocused, multiline, normalizedValue, suggestions]);

  return (
    <View style={styles.field}>
      {!hideLabel ? (
        <ThemedText
          type="smallBold"
          style={[styles.fieldLabel, labelColor ? { color: labelColor } : null]}>
          {label}
        </ThemedText>
      ) : null}
      <View style={styles.fieldInputWrapper}>
        <TextInput
          ref={inputRef}
          value={value}
          onChangeText={onChangeText}
          onFocus={(event) => {
            setIsFocused(true);
            onFieldFocusTarget?.(fieldId, event.nativeEvent.target);
          }}
          onBlur={() => {
            if (interactingWithSuggestionsRef.current) {
              return;
            }
            setIsFocused(false);
            onFieldBlur?.(fieldId);
          }}
          placeholder={isFocused ? '' : placeholder}
          placeholderTextColor={UIColors.input.placeholder}
          multiline={multiline}
          keyboardType={keyboardType}
          autoFocus={autoFocus}
          includeFontPadding={!multiline && Platform.OS === 'android' ? false : undefined}
          {...textInputCaretProps}
          style={[
            styles.input,
            multiline ? styles.inputMultiline : styles.inputSingleLine,
            value.length > 0 && styles.inputWithClear,
            {
              color: theme.text,
              /** Match Search bar (`searchInput.borderWidth`) so error rings read clearly. */
              borderWidth: error ? 2 : 1,
              borderColor: error ? UIColors.feedback.error : fieldBorderColor,
              backgroundColor:
                theme.background === Colors.dark.background ? Colors.dark.backgroundElement : theme.background,
            },
          ]}
        />
        {value.length > 0 ? (
          <Pressable
            onPress={() => onChangeText('')}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={t('common.clearField', {
              label: label.replace(/\s*\*$/, '').trim(),
            })}
            style={({ pressed }) => [
              styles.fieldClearButton,
              multiline ? styles.fieldClearButtonMultiline : styles.fieldClearButtonSingleLine,
              {
                backgroundColor: pressed ? mainColor.mainColorPressed : mainColor.mainColor,
              },
            ]}>
            <ThemedText style={styles.fieldClearButtonText}>×</ThemedText>
          </Pressable>
        ) : null}
      </View>
      {visibleSuggestions.length > 0 ? (
        <View style={[styles.suggestionsBox, { borderColor: fieldBorderColor, backgroundColor: theme.background }]}>
          <ScrollView
            nestedScrollEnabled
            keyboardShouldPersistTaps="always"
            onTouchStart={() => {
              interactingWithSuggestionsRef.current = true;
            }}
            onTouchEnd={() => {
              setTimeout(() => {
                interactingWithSuggestionsRef.current = false;
              }, 120);
            }}
            style={styles.suggestionsScroll}>
            {visibleSuggestions.map((suggestion) => (
              <Pressable
                key={`${fieldId}-${suggestion}`}
                onPress={() => {
                  interactingWithSuggestionsRef.current = false;
                  onChangeText(suggestion);
                  onFieldBlur?.(fieldId);
                  setIsFocused(false);
                }}
                style={({ pressed }) => [styles.suggestionItem, pressed ? styles.suggestionItemPressed : null]}>
                <ThemedText type="small">{suggestion}</ThemedText>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      ) : null}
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
  optionalDetailsInitiallyOpen?: boolean;
};

const EMPTY_AUTOCOMPLETE_VALUES: CaptureAutocompleteValues = {
  artists: [],
  albums: [],
  titles: [],
  genres: [],
  labels: [],
};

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

export function CaptureForm({
  form,
  onSave,
  onFieldFocusTarget,
  optionalDetailsInitiallyOpen = false,
}: CaptureFormProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const mainColor = useMainColor();
  const accentSurfaceColor =
    theme.background === Colors.dark.background ? mainColor.mainColorSurfaceDark : mainColor.mainColorSurface;
  const fieldBorderColor =
    theme.background === Colors.light.background ? UIColors.input.borderLight : theme.backgroundSelected;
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
  const disabledBackground =
    theme.background === Colors.dark.background
      ? UIColors.state.inactiveFilledCapsuleBackgroundDark
      : theme.backgroundSelected;
  const disabledText =
    theme.background === Colors.dark.background ? UIColors.state.inactiveFilledCapsuleLabelDark : theme.textSecondary;
  const accentLabelColor = UIColors.neutral.black;
  const accentBlockStyle = useMemo(
    () => ({
      backgroundColor: accentSurfaceColor,
      borderColor: mainColor.mainColor,
    }),
    [accentSurfaceColor, mainColor.mainColor]
  );
  const sectionHeaderBandStyle = useMemo<ViewStyle>(
    () => ({ backgroundColor: mainColor.mainColor }),
    [mainColor.mainColor]
  );
  const [autocompleteValues, setAutocompleteValues] =
    useState<CaptureAutocompleteValues>(EMPTY_AUTOCOMPLETE_VALUES);
  const [optionalDetailsOpen, setOptionalDetailsOpen] = useState(optionalDetailsInitiallyOpen);
  const fieldInputRefs = useRef<Partial<Record<string, RefObject<TextInput | null>>>>({});

  useEffect(() => {
    setOptionalDetailsOpen(optionalDetailsInitiallyOpen);
  }, [optionalDetailsInitiallyOpen]);

  const getFieldInputRef = useCallback((fieldId: string): RefObject<TextInput | null> => {
    if (!fieldInputRefs.current[fieldId]) {
      fieldInputRefs.current[fieldId] = createRef<TextInput>();
    }
    return fieldInputRefs.current[fieldId]!;
  }, []);

  const focusFieldAfterInteractions = useCallback(
    (fieldId: string, isActive: () => boolean) => {
      const scrollRetryTimeoutIds: ReturnType<typeof setTimeout>[] = [];

      const scrollFieldIntoView = (targetFieldId: string, input: TextInput) => {
        if (!onFieldFocusTarget) {
          return;
        }
        const target = findNodeHandle(input);
        if (typeof target === 'number') {
          onFieldFocusTarget(targetFieldId, target);
        }
      };

      const runFocusAndMaybeScroll = () => {
        if (!isActive()) {
          return;
        }
        const input = getFieldInputRef(fieldId).current;
        if (!input) {
          return;
        }

        input.focus();

        const scroll = () => {
          if (!isActive()) {
            return;
          }
          scrollFieldIntoView(fieldId, input);
        };

        requestAnimationFrame(scroll);
        for (const delayMs of [50, 150, 350]) {
          scrollRetryTimeoutIds.push(setTimeout(scroll, delayMs));
        }
      };

      const interaction = InteractionManager.runAfterInteractions(() => {
        if (!isActive()) {
          return;
        }
        requestAnimationFrame(runFocusAndMaybeScroll);
      });

      return () => {
        interaction.cancel();
        for (const timeoutId of scrollRetryTimeoutIds) {
          clearTimeout(timeoutId);
        }
      };
    },
    [getFieldInputRef, onFieldFocusTarget]
  );

  useEffect(() => {
    let isActive = true;
    void getCaptureAutocompleteValues().then((next) => {
      if (!isActive) {
        return;
      }
      setAutocompleteValues(next);
    });
    return () => {
      isActive = false;
    };
  }, []);

  useFocusEffect(
    useCallback(() => {
      let isActive = true;
      void getCaptureAutocompleteValues().then((next) => {
        if (!isActive) {
          return;
        }
        setAutocompleteValues(next);
      });

      const restoreFieldId = consumeCaptureFocusRestore();
      const cancelFocusTask =
        restoreFieldId !== null
          ? focusFieldAfterInteractions(restoreFieldId, () => isActive)
          : undefined;

      return () => {
        isActive = false;
        cancelFocusTask?.();
      };
    }, [focusFieldAfterInteractions])
  );

  const displayedErrors: Partial<Record<keyof typeof values, string>> = {};
  for (const key of Object.keys(values) as (keyof typeof values)[]) {
    if (isSubmitted || touched[key]) {
      const next = validationErrors[key];
      if (next) {
        displayedErrors[key] = t(next);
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

    Alert.alert(t('capture.resetTitle'), t('capture.resetMessage'), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('common.reset'), style: 'destructive', onPress: () => reset() },
    ]);
  }

  return (
    <View style={styles.form}>
      <ThemedView
        type="backgroundElement"
        style={[styles.musicalEventBlock, accentBlockStyle]}>
        <View style={[styles.sectionHeaderBand, sectionHeaderBandStyle]}>
          <ThemedText type="smallBold" style={styles.sectionHeaderText}>
            {t('capture.musicalEvent')}
          </ThemedText>
        </View>

        <Field
          fieldId="description"
          label={t('capture.fields.description')}
          value={values.description}
          onChangeText={(next) => setFieldValue('description', next)}
          placeholder={t('capture.fields.descriptionPlaceholder')}
          multiline
          error={displayedErrors.description}
          labelColor={accentLabelColor}
          onFieldFocusTarget={onFieldFocusTarget}
          onFieldBlur={handleFieldBlur}
          inputRef={getFieldInputRef('description')}
        />

        <View style={styles.timeRow}>
          <View style={styles.timeColumn}>
            <Field
              fieldId="startTime"
              label={t('capture.fields.startTime')}
              value={values.startTime}
              onChangeText={(next) => setFieldValue('startTime', normalizeTimeInput(next))}
              placeholder={t('capture.fields.timePlaceholder')}
              error={displayedErrors.startTime}
              keyboardType="numbers-and-punctuation"
              labelColor={accentLabelColor}
              onFieldFocusTarget={onFieldFocusTarget}
              onFieldBlur={handleFieldBlur}
              inputRef={getFieldInputRef('startTime')}
            />
          </View>
          <View style={styles.timeColumn}>
            <Field
              fieldId="endTime"
              label={t('capture.fields.endTime')}
              value={values.endTime}
              onChangeText={(next) => setFieldValue('endTime', normalizeTimeInput(next))}
              placeholder={t('capture.fields.timePlaceholder')}
              error={displayedErrors.endTime}
              keyboardType="numbers-and-punctuation"
              labelColor={accentLabelColor}
              onFieldFocusTarget={onFieldFocusTarget}
              onFieldBlur={handleFieldBlur}
              inputRef={getFieldInputRef('endTime')}
            />
          </View>
        </View>
      </ThemedView>

      <ThemedView
        type="backgroundElement"
        style={[styles.trackInfoBlock, accentBlockStyle]}>
        <View style={[styles.sectionHeaderBand, sectionHeaderBandStyle]}>
          <ThemedText type="smallBold" style={styles.sectionHeaderText}>
            {t('capture.trackInfo')}
          </ThemedText>
        </View>

        <Field
          fieldId="artist"
          label={t('capture.fields.artist')}
          value={values.artist}
          onChangeText={(next) => setFieldValue('artist', next)}
          placeholder=""
          error={displayedErrors.artist}
          labelColor={accentLabelColor}
          onFieldFocusTarget={onFieldFocusTarget}
          onFieldBlur={handleFieldBlur}
          inputRef={getFieldInputRef('artist')}
          suggestions={autocompleteValues.artists}
        />

        <Field
          fieldId="title"
          label={t('capture.fields.title')}
          value={values.title}
          onChangeText={(next) => setFieldValue('title', next)}
          placeholder=""
          error={displayedErrors.title}
          labelColor={accentLabelColor}
          onFieldFocusTarget={onFieldFocusTarget}
          onFieldBlur={handleFieldBlur}
          inputRef={getFieldInputRef('title')}
          suggestions={autocompleteValues.titles}
        />
      </ThemedView>

      <Collapsible
        title={t('capture.optionalDetails')}
        indicator="radio"
        contentVariant="accent"
        contentDensity="compact"
        contentWidth="full"
        open={optionalDetailsOpen}
        onOpenChange={setOptionalDetailsOpen}>
        <View style={styles.optionalContent}>
          <Field
            fieldId="album"
            label={t('capture.fields.album')}
            value={values.album}
            onChangeText={(next) => setFieldValue('album', next)}
            placeholder=""
            labelColor={accentLabelColor}
            onFieldFocusTarget={onFieldFocusTarget}
            onFieldBlur={handleFieldBlur}
            inputRef={getFieldInputRef('album')}
            suggestions={autocompleteValues.albums}
          />
          <Field
            fieldId="genre"
            label={t('capture.fields.genre')}
            value={values.genre}
            onChangeText={(next) => setFieldValue('genre', next)}
            placeholder=""
            labelColor={accentLabelColor}
            onFieldFocusTarget={onFieldFocusTarget}
            onFieldBlur={handleFieldBlur}
            inputRef={getFieldInputRef('genre')}
            suggestions={autocompleteValues.genres}
          />
          <Field
            fieldId="trackNumber"
            label={t('capture.fields.trackNumber')}
            value={values.trackNumber}
            onChangeText={(next) => setFieldValue('trackNumber', next)}
            placeholder=""
            keyboardType="number-pad"
            labelColor={accentLabelColor}
            onFieldFocusTarget={onFieldFocusTarget}
            onFieldBlur={handleFieldBlur}
            inputRef={getFieldInputRef('trackNumber')}
            error={displayedErrors.trackNumber}
          />
          <Field
            fieldId="duration"
            label={t('capture.fields.duration')}
            value={values.duration}
            onChangeText={(next) => setFieldValue('duration', normalizeTimeInput(next))}
            placeholder={t('capture.fields.durationPlaceholder')}
            error={displayedErrors.duration}
            keyboardType="numbers-and-punctuation"
            labelColor={accentLabelColor}
            onFieldFocusTarget={onFieldFocusTarget}
            onFieldBlur={handleFieldBlur}
            inputRef={getFieldInputRef('duration')}
            suggestions={autocompleteValues.labels}
          />
          <Field
            fieldId="tempo"
            label={t('capture.fields.tempo')}
            value={values.tempo}
            onChangeText={(next) => setFieldValue('tempo', next)}
            placeholder=""
            keyboardType="number-pad"
            labelColor={accentLabelColor}
            onFieldFocusTarget={onFieldFocusTarget}
            onFieldBlur={handleFieldBlur}
            inputRef={getFieldInputRef('tempo')}
            error={displayedErrors.tempo}
          />
          <Field
            fieldId="label"
            label={t('capture.fields.label')}
            value={values.label}
            onChangeText={(next) => setFieldValue('label', next)}
            placeholder=""
            labelColor={accentLabelColor}
            onFieldFocusTarget={onFieldFocusTarget}
            onFieldBlur={handleFieldBlur}
            inputRef={getFieldInputRef('label')}
          />
          <Field
            fieldId="year"
            label={t('capture.fields.year')}
            value={values.year}
            onChangeText={(next) => setFieldValue('year', next)}
            placeholder={t('capture.fields.yearPlaceholder')}
            keyboardType="number-pad"
            labelColor={accentLabelColor}
            onFieldFocusTarget={onFieldFocusTarget}
            onFieldBlur={handleFieldBlur}
            inputRef={getFieldInputRef('year')}
            error={displayedErrors.year}
          />

          <View style={styles.field}>
            <View style={styles.groupingBlock}>
              <ThemedText type="smallBold" style={styles.darkLabel}>
                {t('capture.grouping')}
              </ThemedText>
              <View style={styles.checkboxRow}>
                <Pressable
                  onPress={() => setFieldValue('isCompilation', !values.isCompilation)}
                  style={({ pressed }) => [styles.checkboxItem, { opacity: pressed ? 0.75 : 1 }]}>
                  <View
                    style={[
                      styles.checkboxBox,
                      {
                        borderColor: fieldBorderColor,
                        backgroundColor: theme.background,
                      },
                    ]}>
                    {values.isCompilation ? (
                      <MaterialCommunityIcons name="check-bold" size={15} color={mainColor.mainColor} />
                    ) : null}
                  </View>
                  <ThemedText type="small" style={styles.darkLabel}>
                    {t('capture.fields.compilation')}
                  </ThemedText>
                </Pressable>

                <Pressable
                  onPress={() => setFieldValue('isMix', !values.isMix)}
                  style={({ pressed }) => [styles.checkboxItem, { opacity: pressed ? 0.75 : 1 }]}>
                  <View
                    style={[
                      styles.checkboxBox,
                      {
                        borderColor: fieldBorderColor,
                        backgroundColor: theme.background,
                      },
                    ]}>
                    {values.isMix ? (
                      <MaterialCommunityIcons name="check-bold" size={15} color={mainColor.mainColor} />
                    ) : null}
                  </View>
                  <ThemedText type="small" style={styles.darkLabel}>
                    {t('capture.fields.mix')}
                  </ThemedText>
                </Pressable>
              </View>
            </View>
          </View>

          <Field
            fieldId="webLink"
            label={t('capture.fields.webLink')}
            value={values.webLink}
            onChangeText={(next) => setFieldValue('webLink', next)}
            placeholder={t('capture.fields.webLinkPlaceholder')}
            keyboardType="url"
            labelColor={accentLabelColor}
            onFieldFocusTarget={onFieldFocusTarget}
            onFieldBlur={handleFieldBlur}
            inputRef={getFieldInputRef('webLink')}
            error={displayedErrors.webLink}
          />

          <Field
            fieldId="comments"
            label={t('capture.fields.comments')}
            value={values.comments}
            onChangeText={(next) => setFieldValue('comments', next)}
            placeholder={t('capture.fields.commentsPlaceholder')}
            labelColor={accentLabelColor}
            onFieldFocusTarget={onFieldFocusTarget}
            onFieldBlur={handleFieldBlur}
            inputRef={getFieldInputRef('comments')}
          />
        </View>
      </Collapsible>

      <View style={styles.actions}>
        <Pressable
          onPress={handleResetPress}
          disabled={!canReset}
          style={({ pressed }) => [
            styles.primaryButton,
            {
              backgroundColor: !canReset
                ? disabledBackground
                : pressed
                  ? UIColors.feedback.errorPressed
                  : UIColors.feedback.error,
              opacity: !canReset ? 0.55 : 1,
            },
          ]}>
          <ThemedText
            style={[styles.primaryButtonText, { color: !canReset ? disabledText : UIColors.neutral.white }]}>
            {t('common.reset')}
          </ThemedText>
        </Pressable>

        <Pressable
          onPress={onSave}
          disabled={!canSave}
          style={({ pressed }) => [
            styles.primaryButton,
            {
              backgroundColor: !canSave
                ? disabledBackground
                : pressed
                  ? mainColor.mainColorPressed
                  : mainColor.mainColor,
              opacity: !canSave ? 0.55 : 1,
            },
          ]}>
          <ThemedText
            style={[styles.primaryButtonText, { color: !canSave ? disabledText : UIColors.neutral.white }]}>
            {t('common.save')}
          </ThemedText>
        </Pressable>
      </View>

      {isSubmitted && Object.keys(validationErrors).length > 0 ? (
        <View style={styles.feedbackError}>
          <ThemedText type="small" style={styles.errorText}>
            {t('capture.requiredBeforeSave')}
          </ThemedText>
        </View>
      ) : null}
    </View>
  );
}

function normalizeForAutocomplete(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

const styles = StyleSheet.create({
  form: {
    gap: Spacing.three,
  },
  field: {
    gap: Spacing.one,
  },
  fieldLabel: {
    paddingLeft: Spacing.two,
  },
  fieldInputWrapper: {
    position: 'relative',
    justifyContent: 'center',
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    minHeight: 36,
    paddingLeft: Spacing.two,
    paddingRight: Spacing.two,
    paddingVertical: 6,
    fontSize: 15,
  },
  inputSingleLine: {
    textAlignVertical: 'center',
  },
  inputWithClear: {
    paddingRight: 38,
  },
  inputMultiline: {
    minHeight: 56,
    paddingTop: Spacing.two,
    paddingBottom: Spacing.two,
    textAlignVertical: 'top',
  },
  fieldClearButton: {
    position: 'absolute',
    right: Spacing.two,
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fieldClearButtonSingleLine: {
    top: 7,
  },
  fieldClearButtonMultiline: {
    top: Spacing.two,
  },
  fieldClearButtonText: {
    color: UIColors.neutral.white,
    fontSize: 16,
    lineHeight: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
  suggestionsBox: {
    borderWidth: 1,
    borderRadius: 10,
    overflow: 'hidden',
  },
  suggestionsScroll: {
    maxHeight: 180,
  },
  suggestionItem: {
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
  },
  suggestionItemPressed: {
    opacity: 0.7,
  },
  trackInfoBlock: {
    borderRadius: 14,
    overflow: 'hidden',
    paddingBottom: Spacing.two,
    paddingHorizontal: Spacing.two,
    paddingTop: Spacing.two,
    gap: Spacing.two,
    borderWidth: 1,
  },
  sectionHeaderBand: {
    marginHorizontal: -Spacing.two,
    marginTop: -Spacing.two,
    marginBottom: Spacing.one,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
  },
  sectionHeaderText: {
    color: UIColors.neutral.white,
  },
  musicalEventBlock: {
    borderRadius: 14,
    overflow: 'hidden',
    paddingBottom: Spacing.two,
    paddingHorizontal: Spacing.two,
    paddingTop: Spacing.two,
    gap: Spacing.two,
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
  groupingBlock: {
    gap: Spacing.one,
    paddingLeft: Spacing.two,
  },
  checkboxRow: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  checkboxItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    paddingVertical: Spacing.one,
  },
  checkboxBox: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actions: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  primaryButton: {
    flex: 1,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.two,
  },
  primaryButtonText: {
    fontWeight: 700,
  },
  errorText: {
    color: UIColors.feedback.error,
  },
  feedbackError: {
    borderRadius: 12,
    backgroundColor: UIColors.feedback.errorBg,
    borderColor: UIColors.feedback.error,
    borderWidth: 1,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
  },
  darkLabel: {
    color: UIColors.neutral.black,
  },
});
