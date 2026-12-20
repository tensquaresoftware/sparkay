import { Alert } from 'react-native';
import type { useRouter } from 'expo-router';

import { updateNoteById } from '@/data/db/notes-db';
import type { useCaptureForm } from '@/features/capture/hooks/use-capture-form';
import { addRecentNote, refreshRecentNotes } from '@/features/home/store/recent-notes-store';
import { refreshSearchNotesSafely } from '@/features/search/store/search-notes-store';
import { APP_ROUTES } from '@/shared/constants/app-routes';
import type { TranslateFn } from '@/i18n/translate';

type CaptureFormController = ReturnType<typeof useCaptureForm>;
type AppRouter = ReturnType<typeof useRouter>;

export type SaveCaptureNoteInput = {
  form: CaptureFormController;
  editNoteId: string | undefined;
  resolvedEditNoteId: string | null;
  t: TranslateFn;
  router: AppRouter;
  returnFrom: string | undefined;
  returnSessionId: string | undefined;
  returnOriginId: string | undefined;
  returnQuery: string | undefined;
  redirectTimer: { current: ReturnType<typeof setTimeout> | null };
  setShowSavedBanner: (next: boolean) => void;
};

function capturePayload(form: CaptureFormController) {
  return {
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
}

async function persistCapture(
  form: CaptureFormController,
  editNoteId: string | undefined,
  resolvedEditNoteId: string | null,
  t: TranslateFn,
) {
  const payload = capturePayload(form);
  if (!editNoteId) {
    await addRecentNote(payload);
    void refreshSearchNotesSafely();
    return true;
  }
  if (resolvedEditNoteId !== editNoteId) {
    Alert.alert(t('capture.alerts.noteUnavailableTitle'), t('capture.alerts.noteUnavailableMessage'));
    return false;
  }
  const updated = await updateNoteById(editNoteId, payload);
  if (!updated) {
    Alert.alert(t('capture.alerts.updateFailedTitle'), t('capture.alerts.updateFailedMessage'));
    return false;
  }
  await refreshRecentNotes();
  void refreshSearchNotesSafely();
  return true;
}

function scheduleCaptureRedirect(input: SaveCaptureNoteInput) {
  input.setShowSavedBanner(false);
  if (input.editNoteId) {
    input.router.push({
      pathname: '/note/[id]',
      params: {
        id: input.editNoteId,
        from: input.returnFrom ?? '',
        sessionId: input.returnSessionId ?? '',
        originId: input.returnOriginId ?? '',
        focusedNoteId: input.editNoteId,
        q: input.returnQuery ?? '',
      },
    });
    return;
  }
  input.router.push(`/${APP_ROUTES.home}`);
}

export async function saveCaptureNote(input: SaveCaptureNoteInput) {
  if (!input.form.submit()) {
    return;
  }
  const saved = await persistCapture(
    input.form,
    input.editNoteId,
    input.resolvedEditNoteId,
    input.t,
  );
  if (!saved) {
    return;
  }
  input.form.reset();
  input.setShowSavedBanner(true);
  if (input.redirectTimer.current) {
    clearTimeout(input.redirectTimer.current);
  }
  input.redirectTimer.current = setTimeout(() => {
    scheduleCaptureRedirect(input);
  }, 550);
}
