import { useMemo, useRef, useState, type RefObject } from 'react';
import {
  KeyboardTypeOptions,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Colors, Spacing, UIColors } from '@/constants/theme';
import { useMainColor } from '@/hooks/use-main-color';
import { useMainColorTextInputCaretProps } from '@/hooks/use-main-color-text-input-caret';
import { useTheme } from '@/hooks/use-theme';
import { useTranslation } from '@/i18n/use-translation';

export type CaptureFieldProps = {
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
};

type CaptureFieldInputProps = {
  label: string;
  value: string;
  onChangeText: (next: string) => void;
  placeholder: string;
  multiline: boolean;
  error?: string;
  keyboardType?: KeyboardTypeOptions;
  fieldId: string;
  onFieldFocusTarget?: (fieldId: string, target: number) => void;
  onFieldBlur?: (fieldId: string) => void;
  autoFocus: boolean;
  inputRef?: RefObject<TextInput | null>;
  isFocused: boolean;
  setIsFocused: (next: boolean) => void;
  interactingWithSuggestionsRef: RefObject<boolean>;
  fieldBorderColor: string;
};

type CaptureFieldSuggestionsProps = {
  fieldId: string;
  suggestions: string[];
  fieldBorderColor: string;
  backgroundColor: string;
  onPick: (suggestion: string) => void;
  interactingWithSuggestionsRef: RefObject<boolean>;
  setIsFocused: (next: boolean) => void;
};

function normalizeForAutocomplete(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function pickVisibleSuggestions(
  suggestions: string[],
  normalizedValue: string,
  isFocused: boolean,
  multiline: boolean,
) {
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
}

function CaptureFieldSuggestions(props: CaptureFieldSuggestionsProps) {
  if (props.suggestions.length === 0) {
    return null;
  }
  return (
    <View
      style={[
        styles.suggestionsBox,
        { borderColor: props.fieldBorderColor, backgroundColor: props.backgroundColor },
      ]}>
      <ScrollView
        nestedScrollEnabled
        keyboardShouldPersistTaps="always"
        onTouchStart={() => {
          props.interactingWithSuggestionsRef.current = true;
        }}
        onTouchEnd={() => {
          setTimeout(() => {
            props.interactingWithSuggestionsRef.current = false;
          }, 120);
        }}
        style={styles.suggestionsScroll}>
        {props.suggestions.map((suggestion) => (
          <Pressable
            key={`${props.fieldId}-${suggestion}`}
            onPress={() => {
              props.interactingWithSuggestionsRef.current = false;
              props.onPick(suggestion);
              props.setIsFocused(false);
            }}
            style={({ pressed }) => [styles.suggestionItem, pressed ? styles.suggestionItemPressed : null]}>
            <ThemedText type="small">{suggestion}</ThemedText>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

function CaptureFieldClearButton({
  label,
  multiline,
  onClear,
}: {
  label: string;
  multiline: boolean;
  onClear: () => void;
}) {
  const { t } = useTranslation();
  const mainColor = useMainColor();
  return (
    <Pressable
      onPress={onClear}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={t('common.clearField', {
        label: label.replace(/\s*\*$/, '').trim(),
      })}
      style={({ pressed }) => [
        styles.fieldClearButton,
        multiline ? styles.fieldClearButtonMultiline : styles.fieldClearButtonSingleLine,
        { backgroundColor: pressed ? mainColor.mainColorPressed : mainColor.mainColor },
      ]}>
      <ThemedText style={styles.fieldClearButtonText}>×</ThemedText>
    </Pressable>
  );
}

function captureFieldInputStyle(
  props: CaptureFieldInputProps,
  theme: ReturnType<typeof useTheme>,
) {
  return [
    styles.input,
    props.multiline ? styles.inputMultiline : styles.inputSingleLine,
    props.value.length > 0 && styles.inputWithClear,
    {
      color: theme.text,
      borderWidth: props.error ? 2 : 1,
      borderColor: props.error ? UIColors.feedback.error : props.fieldBorderColor,
      backgroundColor:
        theme.background === Colors.dark.background ? Colors.dark.backgroundElement : theme.background,
    },
  ];
}

function CaptureFieldInput(props: CaptureFieldInputProps) {
  const theme = useTheme();
  const textInputCaretProps = useMainColorTextInputCaretProps();

  return (
    <View style={styles.fieldInputWrapper}>
      <TextInput
        ref={props.inputRef}
        value={props.value}
        onChangeText={props.onChangeText}
        onFocus={(event) => {
          props.setIsFocused(true);
          props.onFieldFocusTarget?.(props.fieldId, event.nativeEvent.target);
        }}
        onBlur={() => {
          if (props.interactingWithSuggestionsRef.current) {
            return;
          }
          props.setIsFocused(false);
          props.onFieldBlur?.(props.fieldId);
        }}
        placeholder={props.isFocused ? '' : props.placeholder}
        placeholderTextColor={UIColors.input.placeholder}
        multiline={props.multiline}
        keyboardType={props.keyboardType}
        autoFocus={props.autoFocus}
        {...(Platform.OS === 'android' && !props.multiline
          ? ({ includeFontPadding: false } as Record<string, boolean>)
          : {})}
        {...textInputCaretProps}
        style={captureFieldInputStyle(props, theme)}
      />
      {props.value.length > 0 ? (
        <CaptureFieldClearButton
          label={props.label}
          multiline={props.multiline}
          onClear={() => props.onChangeText('')}
        />
      ) : null}
    </View>
  );
}

function CaptureFieldControls(
  props: CaptureFieldInputProps & {
    backgroundColor: string;
    suggestions: string[];
  },
) {
  return (
    <>
      <CaptureFieldInput {...props} />
      <CaptureFieldSuggestions
        fieldId={props.fieldId}
        suggestions={props.suggestions}
        fieldBorderColor={props.fieldBorderColor}
        backgroundColor={props.backgroundColor}
        interactingWithSuggestionsRef={props.interactingWithSuggestionsRef}
        setIsFocused={props.setIsFocused}
        onPick={(suggestion) => {
          props.onChangeText(suggestion);
          props.onFieldBlur?.(props.fieldId);
        }}
      />
    </>
  );
}

export function CaptureField(props: CaptureFieldProps) {
  const theme = useTheme();
  const multiline = props.multiline ?? false;
  const fieldBorderColor =
    theme.background === Colors.light.background ? UIColors.input.borderLight : theme.backgroundSelected;
  const [isFocused, setIsFocused] = useState(false);
  const interactingWithSuggestionsRef = useRef(false);
  const normalizedValue = useMemo(() => normalizeForAutocomplete(props.value), [props.value]);
  const visibleSuggestions = useMemo(
    () => pickVisibleSuggestions(props.suggestions ?? [], normalizedValue, isFocused, multiline),
    [isFocused, multiline, normalizedValue, props.suggestions],
  );

  return (
    <View style={styles.field}>
      {!props.hideLabel ? (
        <ThemedText
          type="smallBold"
          style={[styles.fieldLabel, props.labelColor ? { color: props.labelColor } : null]}>
          {props.label}
        </ThemedText>
      ) : null}
      <CaptureFieldControls
        label={props.label}
        value={props.value}
        onChangeText={props.onChangeText}
        placeholder={props.placeholder}
        multiline={multiline}
        error={props.error}
        keyboardType={props.keyboardType}
        fieldId={props.fieldId}
        onFieldFocusTarget={props.onFieldFocusTarget}
        onFieldBlur={props.onFieldBlur}
        autoFocus={props.autoFocus ?? false}
        inputRef={props.inputRef}
        isFocused={isFocused}
        setIsFocused={setIsFocused}
        interactingWithSuggestionsRef={interactingWithSuggestionsRef}
        fieldBorderColor={fieldBorderColor}
        backgroundColor={theme.background}
        suggestions={visibleSuggestions}
      />
      {props.error ? <ThemedText type="small" style={styles.errorText}>{props.error}</ThemedText> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: Spacing.one },
  fieldLabel: { paddingLeft: Spacing.two },
  fieldInputWrapper: { position: 'relative', justifyContent: 'center' },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    minHeight: 36,
    paddingLeft: Spacing.two,
    paddingRight: Spacing.two,
    paddingVertical: 6,
    fontSize: 15,
  },
  inputSingleLine: { textAlignVertical: 'center' },
  inputWithClear: { paddingRight: 38 },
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
  fieldClearButtonSingleLine: { top: 7 },
  fieldClearButtonMultiline: { top: Spacing.two },
  fieldClearButtonText: {
    color: UIColors.neutral.white,
    fontSize: 16,
    lineHeight: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
  suggestionsBox: { borderWidth: 1, borderRadius: 10, overflow: 'hidden' },
  suggestionsScroll: { maxHeight: 180 },
  suggestionItem: { paddingHorizontal: Spacing.two, paddingVertical: Spacing.one },
  suggestionItemPressed: { opacity: 0.7 },
  errorText: { color: UIColors.feedback.error },
});
