import { KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ScreenScrollLayout } from '@/components/screen-scroll-layout';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { DismissKeyboardPressable } from '@/components/ui/dismiss-keyboard-pressable';
import { Spacing, UIColors } from '@/constants/theme';
import { CaptureForm } from '@/features/capture/components/capture-form';
import { useCaptureScreen } from '@/features/capture/hooks/use-capture-screen';
import { CaptureScreenHeader } from '@/features/capture/screens/capture-screen-header';
import { useMainColor } from '@/hooks/use-main-color';

export function CaptureScreen() {
  const screen = useCaptureScreen();
  const insets = useSafeAreaInsets();
  const mainColor = useMainColor();

  return (
    <KeyboardAvoidingView
      style={styles.keyboardAvoid}
      behavior="padding"
      keyboardVerticalOffset={Platform.OS === 'android' ? insets.top : 0}>
      <ScreenScrollLayout
        ref={screen.scrollRef}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        header={<CaptureScreenHeader isEditMode={screen.isEditMode} />}>
        <ThemedView style={styles.container}>
          <DismissKeyboardPressable style={styles.content}>
            {screen.showSavedBanner ? (
              <View style={[styles.successBanner, { backgroundColor: mainColor.mainColor }]}>
                <ThemedText type="small" style={styles.successText}>
                  {screen.isEditMode ? screen.t('capture.updated') : screen.t('capture.saved')}
                </ThemedText>
              </View>
            ) : null}
            <CaptureForm
              form={screen.form}
              onSave={screen.handleSave}
              onFieldFocusTarget={screen.handleFieldFocusTarget}
              optionalDetailsInitiallyOpen={screen.optionalDetailsInitiallyOpen}
            />
          </DismissKeyboardPressable>
        </ThemedView>
      </ScreenScrollLayout>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  keyboardAvoid: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: Spacing.three,
  },
  container: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'stretch',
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
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  successText: {
    color: UIColors.neutral.white,
    fontWeight: 700,
  },
});
