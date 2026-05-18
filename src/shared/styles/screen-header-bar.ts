import { StyleSheet } from 'react-native';

import { Spacing, UIColors } from '@/constants/theme';

/** Content row height for primary screen title bars (Home reference). */
export const SCREEN_HEADER_CONTENT_MIN_HEIGHT = 24;

export const screenHeaderBarStyles = StyleSheet.create({
  bar: {
    paddingBottom: Spacing.one + 7,
    paddingHorizontal: Spacing.three,
  },
  content: {
    minHeight: SCREEN_HEADER_CONTENT_MIN_HEIGHT,
    maxHeight: SCREEN_HEADER_CONTENT_MIN_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: SCREEN_HEADER_CONTENT_MIN_HEIGHT,
    maxHeight: SCREEN_HEADER_CONTENT_MIN_HEIGHT,
  },
  title: {
    color: UIColors.neutral.white,
    textAlign: 'center',
    fontSize: 18,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    fontWeight: '700',
    marginTop: -1,
  },
  titleOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    zIndex: 1,
  },
  /** Above `titleOverlay` so back navigation does not trigger title shortcuts. */
  headerBackButton: {
    position: 'absolute',
    left: 0,
    zIndex: 2,
    elevation: 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    paddingVertical: Spacing.half,
    paddingRight: Spacing.one,
  },
  headerBackLabel: {
    color: UIColors.neutral.white,
    fontSize: 16,
    fontWeight: '600',
  },
  helpSlot: {
    position: 'absolute',
    right: 0,
    height: SCREEN_HEADER_CONTENT_MIN_HEIGHT,
    justifyContent: 'center',
    zIndex: 2,
    elevation: 2,
  },
});
