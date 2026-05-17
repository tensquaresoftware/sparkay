import type { EventArg, NavigationProp, ParamListBase } from '@react-navigation/native';
import { Alert } from 'react-native';

import { getCaptureFormGuardSnapshot } from '@/features/capture/store/capture-form-guard-store';
import { APP_ROUTES } from '@/shared/constants/app-routes';

export type CaptureTabPressAlertCopy = {
  discardTitle: string;
  discardMessageEdit: string;
  discardMessageNew: string;
  stay: string;
  discard: string;
};

function discardAlertMessage(copy: CaptureTabPressAlertCopy, isEditingExistingNote: boolean): string {
  return isEditingExistingNote ? copy.discardMessageEdit : copy.discardMessageNew;
}

/** Blocks tab switches away from Capture when the form has unsaved edits. */
export function handleCaptureTabPressIfLeavingDirty(
  e: EventArg<'tabPress', true>,
  navigation: NavigationProp<ParamListBase>,
  copy: CaptureTabPressAlertCopy,
  navigateToTarget: (targetRouteName: string) => void
): void {
  const state = navigation.getState();
  const currentRoute = state.routes[state.index];
  if (currentRoute?.name !== APP_ROUTES.capture) {
    return;
  }

  const { isDirty, isEditingExistingNote, abandonEdits } = getCaptureFormGuardSnapshot();
  if (!isDirty) {
    return;
  }

  const targetKey = e.target;
  if (!targetKey) {
    return;
  }

  const targetRoute = state.routes.find((route) => route.key === targetKey);
  if (!targetRoute || targetRoute.name === APP_ROUTES.capture) {
    return;
  }

  e.preventDefault();

  Alert.alert(copy.discardTitle, discardAlertMessage(copy, isEditingExistingNote), [
    { text: copy.stay, style: 'cancel' },
    {
      text: copy.discard,
      onPress: () => {
        abandonEdits();
        navigateToTarget(targetRoute.name);
      },
    },
  ]);
}
