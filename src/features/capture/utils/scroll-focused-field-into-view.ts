import {
  findNodeHandle,
  Platform,
  UIManager,
  type ScrollView,
} from 'react-native';

/** Extra scroll offset from top of scroll content to keep the focused field visible below the pinned header. */
export function getCaptureFieldScrollOffset(fieldId: string): number {
  if (fieldId === 'artist') {
    return 78;
  }
  if (
    fieldId === 'title' ||
    fieldId === 'album' ||
    fieldId === 'genre' ||
    fieldId === 'trackNumber' ||
    fieldId === 'label'
  ) {
    return 168;
  }
  if (fieldId === 'description') {
    return 118;
  }
  if (fieldId === 'startTime' || fieldId === 'endTime') {
    return 220;
  }
  if (fieldId === 'year' || fieldId === 'duration' || fieldId === 'tempo') {
    return 260;
  }
  if (fieldId === 'webLink' || fieldId === 'comments') {
    return 300;
  }
  return 52;
}

function scrollViaScrollResponder(
  scrollView: ScrollView,
  nativeTarget: number,
  additionalOffset: number,
): void {
  const scrollResponder = (
    scrollView as ScrollView & {
      getScrollResponder?: () => {
        scrollResponderScrollNativeHandleToKeyboard?: (
          handle: number,
          additionalOffset?: number,
          preventNegativeScrollOffset?: boolean,
        ) => void;
      };
    }
  ).getScrollResponder?.();
  scrollResponder?.scrollResponderScrollNativeHandleToKeyboard?.(
    nativeTarget,
    additionalOffset,
    true,
  );
}

export function scrollFocusedFieldIntoView(
  scrollView: ScrollView | null,
  nativeTarget: number,
  additionalOffset: number,
): void {
  if (!scrollView) {
    return;
  }

  if (Platform.OS === 'android') {
    const scrollNode = findNodeHandle(scrollView);
    if (scrollNode == null) {
      scrollViaScrollResponder(scrollView, nativeTarget, additionalOffset);
      return;
    }
    UIManager.measureLayout(
      nativeTarget,
      scrollNode,
      () => {
        scrollViaScrollResponder(scrollView, nativeTarget, additionalOffset);
      },
      (_x, y) => {
        scrollView.scrollTo({ y: Math.max(0, y - additionalOffset), animated: true });
      },
    );
    return;
  }

  scrollViaScrollResponder(scrollView, nativeTarget, additionalOffset);
}
