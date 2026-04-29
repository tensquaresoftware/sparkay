import { useRouter } from 'expo-router';
import { useNavigation, usePreventRemove } from '@react-navigation/native';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useRef, useState } from 'react';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing, UIColors } from '@/constants/theme';
import { CaptureForm } from '@/features/capture/components/capture-form';
import { useCaptureForm } from '@/features/capture/hooks/use-capture-form';
import { addRecentNote } from '@/features/home/store/recent-notes-store';
import { APP_ROUTES } from '@/shared/constants/app-routes';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export function CaptureScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const form = useCaptureForm();
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<ScrollView>(null);
  const [showSavedBanner, setShowSavedBanner] = useState(false);
  const redirectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  usePreventRemove(form.isDirty, ({ data }) => {
    Alert.alert('Discard changes?', 'You have unsaved changes in the capture form.', [
      { text: 'Stay', style: 'cancel' },
      {
        text: 'Discard',
        style: 'destructive',
        onPress: () => {
          form.reset();
          navigation.dispatch(data.action);
        },
      },
    ]);
  });

  async function handleSave() {
    const isValid = form.submit();
    if (!isValid) {
      return;
    }

    await addRecentNote({
      artist: form.values.artist,
      album: form.values.album,
      title: form.values.title,
      genre: form.values.genre,
      startTime: form.values.startTime,
      endTime: form.values.endTime,
      description: form.values.description,
      trackNumber: form.values.trackNumber,
      duration: form.values.duration,
      tempo: form.values.tempo,
      label: form.values.label,
      year: form.values.year,
      isCompilation: form.values.isCompilation,
      isMix: form.values.isMix,
      comments: form.values.comments,
    });

    form.reset();
    setShowSavedBanner(true);
    if (redirectTimer.current) {
      clearTimeout(redirectTimer.current);
    }
    redirectTimer.current = setTimeout(() => {
      setShowSavedBanner(false);
      router.push(`/${APP_ROUTES.home}`);
    }, 550);
  }

  function handleFieldFocusTarget(fieldId: string, target: number) {
    const autocompleteFields = new Set(['artist', 'album', 'title', 'genre', 'label']);
    const additionalOffset = autocompleteFields.has(fieldId) ? 235 : fieldId === 'description' ? 120 : 55;
    const scrollResponder = (scrollRef.current as any)?.getScrollResponder?.();
    scrollResponder?.scrollResponderScrollNativeHandleToKeyboard?.(target, additionalOffset, true);
  }

  return (
    <KeyboardAvoidingView
      style={styles.keyboardAvoid}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={0}>
      <ScrollView
        ref={scrollRef}
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        stickyHeaderIndices={[0]}
        keyboardShouldPersistTaps="handled">
        <View style={[styles.headerBar, { paddingTop: insets.top + Spacing.half }]}>
          <ThemedText style={styles.headerTitle}>Capture New Note</ThemedText>
        </View>
        <ThemedView style={styles.container}>
          <View style={styles.content}>
            {showSavedBanner ? (
              <View style={styles.successBanner}>
                <ThemedText type="small" style={styles.successText}>
                  Note saved successfully.
                </ThemedText>
              </View>
            ) : null}
            <CaptureForm
              form={form}
              onSave={handleSave}
              onFieldFocusTarget={handleFieldFocusTarget}
            />
          </View>
        </ThemedView>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  keyboardAvoid: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: Spacing.two,
  },
  container: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'stretch',
  },
  headerBar: {
    backgroundColor: UIColors.brand.primary,
    paddingBottom: Spacing.one,
    paddingHorizontal: Spacing.three,
  },
  headerTitle: {
    color: UIColors.neutral.white,
    textAlign: 'center',
    fontSize: 18,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    fontWeight: 700,
    marginTop: -5,
  },
  content: {
    width: '100%',
    maxWidth: 480,
    gap: Spacing.three,
    alignSelf: 'center',
    paddingHorizontal: Spacing.three,
    marginTop: Spacing.three,
  },
  successBanner: {
    borderRadius: 12,
    backgroundColor: UIColors.feedback.success,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  successText: {
    color: UIColors.neutral.white,
    fontWeight: 700,
  },
});
