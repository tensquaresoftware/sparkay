import { StyleSheet } from 'react-native';

import { Spacing, UIColors } from '@/constants/theme';

export const captureFormStyles = StyleSheet.create({
  form: {
    gap: Spacing.three,
  },
  field: {
    gap: Spacing.one,
  },
  trackInfoBlock: {
    borderRadius: 14,
    overflow: 'hidden',
    paddingBottom: Spacing.two,
    paddingHorizontal: Spacing.two,
    paddingTop: Spacing.two,
    gap: Spacing.two,
    borderWidth: 1,
  },
  sectionHeaderBand: {
    marginHorizontal: -Spacing.two,
    marginTop: -Spacing.two,
    marginBottom: Spacing.one,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
  },
  sectionHeaderText: {
    color: UIColors.neutral.white,
  },
  musicalEventBlock: {
    borderRadius: 14,
    overflow: 'hidden',
    paddingBottom: Spacing.two,
    paddingHorizontal: Spacing.two,
    paddingTop: Spacing.two,
    gap: Spacing.two,
    borderWidth: 1,
  },
  timeRow: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  timeColumn: {
    flex: 1,
  },
  optionalContent: {
    gap: Spacing.two,
  },
  groupingBlock: {
    gap: Spacing.one,
    paddingLeft: Spacing.two,
  },
  checkboxRow: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  checkboxItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    paddingVertical: Spacing.one,
  },
  checkboxBox: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actions: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  primaryButton: {
    flex: 1,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.two,
  },
  primaryButtonText: {
    fontWeight: 700,
  },
  errorText: {
    color: UIColors.feedback.error,
  },
  feedbackError: {
    borderRadius: 12,
    backgroundColor: UIColors.feedback.errorBg,
    borderColor: UIColors.feedback.error,
    borderWidth: 1,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
  },
  darkLabel: {
    color: UIColors.neutral.black,
  },
});
