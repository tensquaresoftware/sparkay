import { useLocalSearchParams, useRouter } from 'expo-router';
import { useFocusEffect, useNavigation, usePreventRemove } from '@react-navigation/native';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useCallback, useEffect, useRef, useState } from 'react';

import { ScreenScrollLayout } from '@/components/screen-scroll-layout';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { DismissKeyboardPressable } from '@/components/ui/dismiss-keyboard-pressable';
import { Spacing, UIColors } from '@/constants/theme';
import { getNoteById, updateNoteById } from '@/data/db/notes-db';
import { CaptureForm } from '@/features/capture/components/capture-form';
import { setCaptureLastFocusedField } from '@/features/capture/constants/capture-focus-restore';
import { useCaptureForm } from '@/features/capture/hooks/use-capture-form';
import {
  clearCaptureFormGuard,
  setCaptureFormGuard,
} from '@/features/capture/store/capture-form-guard-store';
import {
  hasOptionalCaptureDetails,
  INITIAL_CAPTURE_VALUES,
} from '@/features/capture/validation/capture-schema';
import { addRecentNote, refreshRecentNotes } from '@/features/home/store/recent-notes-store';
import { refreshSearchNotesSafely } from '@/features/search/store/search-notes-store';
import { APP_ROUTES } from '@/shared/constants/app-routes';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useMainColor } from '@/hooks/use-main-color';
import { HeaderHelpButton } from '@/features/help/components/header-help-button';
import { useTranslation } from '@/i18n/use-translation';
import { getHeaderBarShadowStyle } from '@/shared/styles/header-bar-shadow';
import { screenHeaderBarStyles } from '@/shared/styles/screen-header-bar';
import { ScreenHeaderTitle } from '@/shared/styles/screen-header-title';

export function CaptureScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const navigation = useNavigation();
  const form = useCaptureForm();
  const params = useLocalSearchParams<{
    editNoteId?: string | string[];
    returnFrom?: string | string[];
    returnSessionId?: string | string[];
    returnOriginId?: string | string[];
    returnQuery?: string | string[];
  }>();
  const editNoteId = Array.isArray(params.editNoteId) ? params.editNoteId[0] : params.editNoteId;
  const returnFrom = Array.isArray(params.returnFrom) ? params.returnFrom[0] : params.returnFrom;
  const returnSessionId = Array.isArray(params.returnSessionId) ? params.returnSessionId[0] : params.returnSessionId;
  const returnOriginId = Array.isArray(params.returnOriginId) ? params.returnOriginId[0] : params.returnOriginId;
  const returnQuery = Array.isArray(params.returnQuery) ? params.returnQuery[0] : params.returnQuery;
  const insets = useSafeAreaInsets();
  const isDark = useColorScheme() === 'dark';
  const mainColor = useMainColor();
  const scrollRef = useRef<ScrollView>(null);
  const setInitialFormValuesRef = useRef(form.setInitialFormValues);
  const [showSavedBanner, setShowSavedBanner] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [resolvedEditNoteId, setResolvedEditNoteId] = useState<string | null>(null);
  const [optionalDetailsInitiallyOpen, setOptionalDetailsInitiallyOpen] = useState(false);
  const redirectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setInitialFormValuesRef.current = form.setInitialFormValues;
  }, [form]);

  useFocusEffect(
    useCallback(() => {
      let isActive = true;
      if (!editNoteId) {
        setIsEditMode(false);
        setResolvedEditNoteId(null);
        setOptionalDetailsInitiallyOpen(false);
        setInitialFormValuesRef.current(INITIAL_CAPTURE_VALUES);
        return () => {
          isActive = false;
        };
      }
      void getNoteById(editNoteId)
        .then((note) => {
          if (!isActive) {
            return;
          }
          if (!note) {
            setIsEditMode(false);
            setResolvedEditNoteId(null);
            setOptionalDetailsInitiallyOpen(false);
            setInitialFormValuesRef.current(INITIAL_CAPTURE_VALUES);
            return;
          }
          const loadedValues = {
            artist: note.artist,
            album: note.album,
            title: note.title,
            genre: note.genre,
            startTime: note.startTime,
            endTime: note.endTime,
            description: note.description,
            year: note.year,
            duration: note.duration,
            trackNumber: note.trackNumber,
            tempo: note.tempo,
            label: note.label,
            isCompilation: note.isCompilation,
            isMix: note.isMix,
            webLink: note.webLink,
            comments: note.comments,
          };
          setIsEditMode(true);
          setResolvedEditNoteId(note.id);
          setOptionalDetailsInitiallyOpen(hasOptionalCaptureDetails(loadedValues));
          setInitialFormValuesRef.current(loadedValues);
        })
        .catch(() => {
          if (!isActive) {
            return;
          }
          setIsEditMode(false);
          setResolvedEditNoteId(null);
          setOptionalDetailsInitiallyOpen(false);
          setInitialFormValuesRef.current(INITIAL_CAPTURE_VALUES);
          Alert.alert(t('noteDetail.loadErrorTitle'), t('capture.alerts.loadEditFailedMessage'));
        });
      return () => {
        isActive = false;
      };
    }, [editNoteId, t])
  );

  useFocusEffect(
    useCallback(() => {
      return () => clearCaptureFormGuard();
    }, [])
  );

  useEffect(() => {
    setCaptureFormGuard({
      isDirty: form.isDirty,
      isEditingExistingNote: isEditMode,
      abandonEdits: form.abandonEdits,
    });
  }, [form.isDirty, form.abandonEdits, isEditMode]);

  usePreventRemove(form.isDirty, ({ data }) => {
    const discardMessage = isEditMode
      ? t('capture.alerts.discardMessageEdit')
      : t('capture.alerts.discardMessageNew');
    Alert.alert(t('capture.alerts.discardTitle'), discardMessage, [
      { text: t('capture.alerts.stay'), style: 'cancel' },
      {
        text: t('capture.alerts.discard'),
        onPress: () => {
          form.abandonEdits();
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

    const payload = {
      artist: form.values.artist.trim(),
      title: form.values.title.trim(),
      description: form.values.description.trim(),
      startTime: form.values.startTime,
      endTime: form.values.endTime,
      album: form.values.album.trim(),
      genre: form.values.genre.trim(),
      trackNumber: form.values.trackNumber,
      duration: form.values.duration,
      tempo: form.values.tempo,
      label: form.values.label,
      year: form.values.year,
      isCompilation: form.values.isCompilation,
      isMix: form.values.isMix,
      webLink: form.values.webLink.trim(),
      comments: form.values.comments.trim(),
    };
    if (editNoteId) {
      if (resolvedEditNoteId !== editNoteId) {
        Alert.alert(
          t('capture.alerts.noteUnavailableTitle'),
          t('capture.alerts.noteUnavailableMessage')
        );
        return;
      }
      const updated = await updateNoteById(editNoteId, payload);
      if (!updated) {
        Alert.alert(t('capture.alerts.updateFailedTitle'), t('capture.alerts.updateFailedMessage'));
        return;
      }
      await refreshRecentNotes();
      void refreshSearchNotesSafely();
    } else {
      await addRecentNote(payload);
      void refreshSearchNotesSafely();
    }

    form.reset();
    setShowSavedBanner(true);
    if (redirectTimer.current) {
      clearTimeout(redirectTimer.current);
    }
    redirectTimer.current = setTimeout(() => {
      setShowSavedBanner(false);
      if (editNoteId) {
        router.push({
          pathname: `/${APP_ROUTES.note}/${editNoteId}`,
          params: {
            from: returnFrom ?? '',
            sessionId: returnSessionId ?? '',
            originId: returnOriginId ?? '',
            focusedNoteId: editNoteId,
            q: returnQuery ?? '',
          },
        });
        return;
      }
      router.push(`/${APP_ROUTES.home}`);
    }, 550);
  }

  function handleFieldFocusTarget(fieldId: string, target: number) {
    setCaptureLastFocusedField(fieldId);
    // Smaller offset = less upward scroll. Description is the first block under the sticky header.
    let additionalOffset = 52;
    if (fieldId === 'artist') {
      additionalOffset = 78;
    } else if (
      fieldId === 'title' ||
      fieldId === 'album' ||
      fieldId === 'genre' ||
      fieldId === 'trackNumber' ||
      fieldId === 'label'
    ) {
      additionalOffset = 168;
    } else if (fieldId === 'description') {
      additionalOffset = 118;
    }
    const scrollResponder = (scrollRef.current as any)?.getScrollResponder?.();
    scrollResponder?.scrollResponderScrollNativeHandleToKeyboard?.(target, additionalOffset, true);
  }

  return (
    <KeyboardAvoidingView
      style={styles.keyboardAvoid}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={0}>
      <ScreenScrollLayout
        ref={scrollRef}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        header={
          <View
            style={[
              screenHeaderBarStyles.bar,
              { paddingTop: insets.top + Spacing.half, backgroundColor: mainColor.mainColor },
              getHeaderBarShadowStyle(isDark, mainColor),
            ]}>
            <View style={screenHeaderBarStyles.content}>
              <ScreenHeaderTitle
                style={screenHeaderBarStyles.titleOverlay}
                accessibilityRole="header"
                accessibilityLabel={isEditMode ? t('capture.editTitle') : t('capture.title')}>
                {isEditMode ? t('capture.editTitle') : t('capture.title')}
              </ScreenHeaderTitle>
              <View style={screenHeaderBarStyles.helpSlot}>
                <HeaderHelpButton section="capture" accessibilityLabel={t('capture.openHelp')} />
              </View>
            </View>
          </View>
        }>
        <ThemedView style={styles.container}>
          <DismissKeyboardPressable style={styles.content}>
            {showSavedBanner ? (
              <View style={[styles.successBanner, { backgroundColor: mainColor.mainColor }]}>
                <ThemedText type="small" style={styles.successText}>
                  {isEditMode ? t('capture.updated') : t('capture.saved')}
                </ThemedText>
              </View>
            ) : null}
            <CaptureForm
              form={form}
              onSave={handleSave}
              onFieldFocusTarget={handleFieldFocusTarget}
              optionalDetailsInitiallyOpen={optionalDetailsInitiallyOpen}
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
