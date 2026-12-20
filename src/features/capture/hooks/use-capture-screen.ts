import { useFocusEffect, useNavigation, usePreventRemove } from '@react-navigation/native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, type ScrollView } from 'react-native';

import { getNoteById } from '@/data/db/notes-db';
import { setCaptureLastFocusedField } from '@/features/capture/constants/capture-focus-restore';
import { useCaptureForm } from '@/features/capture/hooks/use-capture-form';
import { saveCaptureNote } from '@/features/capture/screens/save-capture-note';
import {
  clearCaptureFormGuard,
  setCaptureFormGuard,
} from '@/features/capture/store/capture-form-guard-store';
import {
  getCaptureFieldScrollOffset,
  scrollFocusedFieldIntoView,
} from '@/features/capture/utils/scroll-focused-field-into-view';
import {
  hasOptionalCaptureDetails,
  INITIAL_CAPTURE_VALUES,
} from '@/features/capture/validation/capture-schema';
import { useTranslation } from '@/i18n/use-translation';
import type { TranslateFn } from '@/i18n/translate';

type CaptureRouteParams = {
  editNoteId?: string | string[];
  returnFrom?: string | string[];
  returnSessionId?: string | string[];
  returnOriginId?: string | string[];
  returnQuery?: string | string[];
};

function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function noteToCaptureValues(note: NonNullable<Awaited<ReturnType<typeof getNoteById>>>) {
  return {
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
}

type CaptureEditSetters = {
  setIsEditMode: (next: boolean) => void;
  setResolvedEditNoteId: (next: string | null) => void;
  setOptionalDetailsInitiallyOpen: (next: boolean) => void;
  setInitialFormValues: (values: typeof INITIAL_CAPTURE_VALUES) => void;
};

function resetCaptureEditState(setters: CaptureEditSetters) {
  setters.setIsEditMode(false);
  setters.setResolvedEditNoteId(null);
  setters.setOptionalDetailsInitiallyOpen(false);
  setters.setInitialFormValues(INITIAL_CAPTURE_VALUES);
}

function applyLoadedCaptureNote(
  note: NonNullable<Awaited<ReturnType<typeof getNoteById>>>,
  setters: CaptureEditSetters,
) {
  const loadedValues = noteToCaptureValues(note);
  setters.setIsEditMode(true);
  setters.setResolvedEditNoteId(note.id);
  setters.setOptionalDetailsInitiallyOpen(hasOptionalCaptureDetails(loadedValues));
  setters.setInitialFormValues(loadedValues);
}

function startCaptureEditLoad(
  editNoteId: string | undefined,
  t: TranslateFn,
  setters: CaptureEditSetters,
) {
  let isActive = true;
  if (!editNoteId) {
    resetCaptureEditState(setters);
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
        resetCaptureEditState(setters);
        return;
      }
      applyLoadedCaptureNote(note, setters);
    })
    .catch(() => {
      if (!isActive) {
        return;
      }
      resetCaptureEditState(setters);
      Alert.alert(t('noteDetail.loadErrorTitle'), t('capture.alerts.loadEditFailedMessage'));
    });
  return () => {
    isActive = false;
  };
}

function useCaptureEditLoader(
  editNoteId: string | undefined,
  t: TranslateFn,
  setInitialFormValues: (values: typeof INITIAL_CAPTURE_VALUES) => void,
) {
  const [isEditMode, setIsEditMode] = useState(false);
  const [resolvedEditNoteId, setResolvedEditNoteId] = useState<string | null>(null);
  const [optionalDetailsInitiallyOpen, setOptionalDetailsInitiallyOpen] = useState(false);
  const settersRef = useRef({
    setIsEditMode,
    setResolvedEditNoteId,
    setOptionalDetailsInitiallyOpen,
    setInitialFormValues,
  });
  settersRef.current.setInitialFormValues = setInitialFormValues;

  useFocusEffect(
    useCallback(
      () => startCaptureEditLoad(editNoteId, t, settersRef.current),
      [editNoteId, t],
    ),
  );

  return { isEditMode, resolvedEditNoteId, optionalDetailsInitiallyOpen };
}

function useCaptureLeaveGuard(
  form: ReturnType<typeof useCaptureForm>,
  isEditMode: boolean,
  t: TranslateFn,
) {
  const navigation = useNavigation();
  useFocusEffect(
    useCallback(() => {
      return () => clearCaptureFormGuard();
    }, []),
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
}

export function useCaptureScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const form = useCaptureForm();
  const params = useLocalSearchParams<CaptureRouteParams>();
  const editNoteId = firstParam(params.editNoteId);
  const scrollRef = useRef<ScrollView>(null);
  const setInitialFormValuesRef = useRef(form.setInitialFormValues);
  const [showSavedBanner, setShowSavedBanner] = useState(false);
  const redirectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const edit = useCaptureEditLoader(editNoteId, t, (values) => setInitialFormValuesRef.current(values));
  useCaptureLeaveGuard(form, edit.isEditMode, t);

  useEffect(() => {
    setInitialFormValuesRef.current = form.setInitialFormValues;
  }, [form]);

  async function handleSave() {
    await saveCaptureNote({
      form,
      editNoteId,
      resolvedEditNoteId: edit.resolvedEditNoteId,
      t,
      router,
      returnFrom: firstParam(params.returnFrom),
      returnSessionId: firstParam(params.returnSessionId),
      returnOriginId: firstParam(params.returnOriginId),
      returnQuery: firstParam(params.returnQuery),
      redirectTimer,
      setShowSavedBanner,
    });
  }

  function handleFieldFocusTarget(fieldId: string, target: number) {
    setCaptureLastFocusedField(fieldId);
    scrollFocusedFieldIntoView(scrollRef.current, target, getCaptureFieldScrollOffset(fieldId));
  }

  return {
    t,
    form,
    scrollRef,
    showSavedBanner,
    isEditMode: edit.isEditMode,
    optionalDetailsInitiallyOpen: edit.optionalDetailsInitiallyOpen,
    handleSave,
    handleFieldFocusTarget,
  };
}
