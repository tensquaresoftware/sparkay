import { findNodeHandle, InteractionManager, type TextInput } from 'react-native';

export function focusCaptureFieldAfterInteractions(
  fieldId: string,
  isActive: () => boolean,
  getInput: () => TextInput | null,
  onFieldFocusTarget?: (fieldId: string, target: number) => void,
) {
  const scrollRetryTimeoutIds: ReturnType<typeof setTimeout>[] = [];

  const scrollFieldIntoView = () => {
    if (!onFieldFocusTarget) {
      return;
    }
    const input = getInput();
    const target = input ? findNodeHandle(input) : null;
    if (typeof target === 'number') {
      onFieldFocusTarget(fieldId, target);
    }
  };

  const runFocusAndMaybeScroll = () => {
    if (!isActive()) {
      return;
    }
    const input = getInput();
    if (!input) {
      return;
    }
    input.focus();
    const scroll = () => {
      if (!isActive()) {
        return;
      }
      scrollFieldIntoView();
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
}
