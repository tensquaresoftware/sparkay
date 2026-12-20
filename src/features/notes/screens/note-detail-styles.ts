import { StyleSheet } from 'react-native';

import { Spacing, UIColors } from '@/constants/theme';

const FIRST_BUTTON_X_OFFSET = -4;
const LAST_BUTTON_X_OFFSET = 4;
const FAVORITE_BUTTON_X_OFFSET = -6;
const NOTE_HEADER_NAV_GAP = Spacing.three;

export const noteDetailStyles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    paddingBottom: Spacing.three,
  },
  container: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'stretch',
  },
  backButton: {
    width: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  firstButton: {
    transform: [{ translateX: FIRST_BUTTON_X_OFFSET }],
  },
  leftActions: {
    position: 'absolute',
    left: 0,
    height: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: NOTE_HEADER_NAV_GAP,
    zIndex: 2,
  },
  rightActions: {
    position: 'absolute',
    right: 0,
    height: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: NOTE_HEADER_NAV_GAP,
    zIndex: 2,
  },
  listButton: {
    width: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ translateX: 5 }],
  },
  nextButton: {
    width: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  lastButton: {
    transform: [{ translateX: LAST_BUTTON_X_OFFSET }],
  },
  navButtonDisabled: {
    opacity: 1,
  },
  content: {
    width: '100%',
    maxWidth: 480,
    gap: Spacing.three,
    alignSelf: 'center',
    paddingHorizontal: Spacing.three,
    marginTop: Spacing.three,
    paddingBottom: Spacing.three,
  },
  sectionCard: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
    paddingBottom: Spacing.two,
    gap: Spacing.two,
  },
  accentSectionCard: {
    paddingBottom: 0,
    gap: 0,
  },
  accentPane: {
    paddingHorizontal: Spacing.two,
    paddingTop: Spacing.two,
    paddingBottom: Spacing.two,
  },
  accentPaneBodyText: {
    color: UIColors.neutral.black,
  },
  accentFieldsPane: {
    paddingTop: Spacing.two,
    paddingBottom: Spacing.two,
    gap: Spacing.two,
  },
  sectionTitleBar: {
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
    marginBottom: 0,
  },
  sectionTitleBarText: {
    color: UIColors.neutral.white,
  },
  favoriteHeaderButton: {
    width: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
    transform: [{ translateX: FAVORITE_BUTTON_X_OFFSET }],
  },
  favoriteHeaderIcon: {
    marginTop: 0,
  },
  caretNavIconWide: {
    transform: [{ scaleX: 1.28 }],
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: Spacing.two,
    gap: Spacing.one,
  },
  label: {
    width: 110,
  },
  value: {
    flex: 1,
    fontWeight: 700,
  },
  webLinkRow: {
    alignItems: 'center',
  },
  webLinkCapsule: {
    flexShrink: 1,
    maxWidth: '100%',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
    alignSelf: 'flex-start',
  },
  webLinkCapsuleText: {
    color: UIColors.neutral.white,
    fontSize: 13,
    lineHeight: 16,
  },
  commentsBlockSection: {
    gap: Spacing.one,
    paddingBottom: Spacing.half,
  },
  commentsBlockLabel: {
    paddingHorizontal: Spacing.two,
  },
  commentsPane: {
    marginHorizontal: Spacing.two,
    borderRadius: 8,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.two,
  },
  commentsPaneText: {
    fontWeight: '500',
    lineHeight: 20,
  },
  commentsValueColumn: {
    flex: 1,
    minWidth: 0,
  },
  commentsInlineValueText: {
    flexGrow: 0,
    flexShrink: 1,
    fontWeight: 700,
  },
  commentsInlineValueFlex: {
    flex: 1,
    fontWeight: 700,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  primaryAction: {
    flex: 1,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.two,
  },
  secondaryAction: {
    flex: 1,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.two,
  },
  actionText: {
    color: UIColors.neutral.white,
    fontWeight: 700,
  },
});
