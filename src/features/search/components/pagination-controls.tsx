import { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { ThemedText } from '@/components/themed-text';
import { Spacing, UIColors } from '@/constants/theme';
import { useMainColor } from '@/hooks/use-main-color';
import { useTranslation } from '@/i18n/use-translation';

/** Horizontal spacing between adjacent pager controls (uniform in all scenarios). */
const PAGER_CLUSTER_GAP = 4;
/** Extra invisible tap padding — vertical emphasis avoids overlapping neighbours sideways. */
const PAGER_HIT_SLOP = { top: 8, bottom: 8, left: 2, right: 2 };

type PaginationControlsProps = {
  currentPage: number;
  totalPages: number;
  onChangePage: (page: number) => void;
};

export function PaginationControls({ currentPage, totalPages, onChangePage }: PaginationControlsProps) {
  const { t } = useTranslation();
  const mainColor = useMainColor();
  const accentStyles = useMemo(
    () => ({
      border: { borderColor: mainColor.mainColor },
      activePage: { backgroundColor: mainColor.mainColor },
      /** Same light fill as matching search note cards (`mainColorSurface`). */
      inactiveFill: { backgroundColor: mainColor.mainColorSurface },
      accentText: { color: mainColor.mainColor },
    }),
    [mainColor]
  );

  if (totalPages <= 1) {
    return null;
  }

  const totalDigits = String(totalPages).length;
  /** Fewer page chips when labels need more horizontal space (100+, 1000+). */
  const maxVisiblePages = totalDigits >= 3 ? 3 : 4;
  /** Line-break fallback only for 1000+ pages; 100–999 stays one row with tighter spacing. */
  const usePaginationWrapLayout = totalDigits >= 4;
  const useCompactNav = totalDigits >= 3;

  const windowStart = Math.max(
    1,
    Math.min(currentPage - (maxVisiblePages - 2), totalPages - maxVisiblePages + 1)
  );
  const windowEnd = Math.min(totalPages, windowStart + maxVisiblePages - 1);
  const pages = Array.from({ length: windowEnd - windowStart + 1 }, (_, index) => windowStart + index);
  const hasLeftEllipsis = windowStart > 1;
  const hasRightEllipsis = windowEnd < totalPages;
  const canGoPrevious = currentPage > 1;
  const canGoNext = currentPage < totalPages;
  const navPressableStyle = (enabled: boolean) =>
    ({ pressed }: { pressed: boolean }) => [
      styles.navButton,
      useCompactNav ? styles.navButtonCompact : null,
      enabled ? [accentStyles.border, accentStyles.inactiveFill] : null,
      !enabled ? styles.buttonDisabled : null,
      pressed ? styles.buttonPressed : null,
    ];

  const iconSize = useCompactNav ? 13 : 14;

  return (
    <View style={styles.container}>
      <View style={styles.edgeCluster}>
        <Pressable
          onPress={() => onChangePage(1)}
          disabled={!canGoPrevious}
          hitSlop={PAGER_HIT_SLOP}
          accessibilityRole="button"
          accessibilityState={{ disabled: !canGoPrevious }}
          accessibilityLabel={t('search.pagination.first')}
          style={navPressableStyle(canGoPrevious)}>
          <Ionicons
            name="play-skip-back"
            size={iconSize}
            color={!canGoPrevious ? UIColors.input.borderLight : mainColor.mainColor}
          />
        </Pressable>

        <Pressable
          onPress={() => onChangePage(Math.max(1, currentPage - 1))}
          disabled={!canGoPrevious}
          hitSlop={PAGER_HIT_SLOP}
          accessibilityRole="button"
          accessibilityState={{ disabled: !canGoPrevious }}
          accessibilityLabel={t('search.pagination.previous')}
          style={navPressableStyle(canGoPrevious)}>
          <Ionicons
            name="caret-back"
            size={iconSize}
            style={styles.caretNavIconWide}
            color={!canGoPrevious ? UIColors.input.borderLight : mainColor.mainColor}
          />
        </Pressable>
      </View>

      <View
        style={[
          styles.middleSlot,
          usePaginationWrapLayout ? styles.middleSlotWrap : null,
        ]}>
        {hasLeftEllipsis ? (
          <ThemedText style={[styles.ellipsis, accentStyles.accentText]} allowFontScaling={false}>
            …
          </ThemedText>
        ) : null}

        {pages.map((page) => {
          const isActive = page === currentPage;
          const labelDigits = String(page).length;
          const useWidePageButton = labelDigits >= 3;
          const pageFontSize = labelDigits >= 4 ? 9 : labelDigits >= 3 ? 10 : 12;

          return (
            <Pressable
              key={page}
              onPress={() => onChangePage(page)}
              hitSlop={PAGER_HIT_SLOP}
              accessibilityRole="button"
              accessibilityLabel={t('search.pagination.goToPage', { page })}
              style={({ pressed }) => [
                styles.pageButton,
                useWidePageButton ? styles.pageButtonRect : styles.pageButtonSquare,
                useWidePageButton && labelDigits === 3 ? styles.pageButtonThreeDigitRect : null,
                useWidePageButton && labelDigits >= 4 ? styles.pageButtonFourDigitRect : null,
                accentStyles.border,
                isActive ? accentStyles.activePage : accentStyles.inactiveFill,
                pressed ? styles.buttonPressed : null,
              ]}>
              <ThemedText
                style={[
                  styles.buttonText,
                  isActive ? styles.buttonTextActive : accentStyles.accentText,
                  { fontSize: pageFontSize, lineHeight: pageFontSize + 2 },
                ]}>
                {page}
              </ThemedText>
            </Pressable>
          );
        })}

        {hasRightEllipsis ? (
          <ThemedText style={[styles.ellipsis, accentStyles.accentText]} allowFontScaling={false}>
            …
          </ThemedText>
        ) : null}
      </View>

      <View style={styles.edgeCluster}>
        <Pressable
          onPress={() => onChangePage(Math.min(totalPages, currentPage + 1))}
          disabled={!canGoNext}
          hitSlop={PAGER_HIT_SLOP}
          accessibilityRole="button"
          accessibilityState={{ disabled: !canGoNext }}
          accessibilityLabel={t('search.pagination.next')}
          style={navPressableStyle(canGoNext)}>
          <Ionicons
            name="caret-forward"
            size={iconSize}
            style={styles.caretNavIconWide}
            color={!canGoNext ? UIColors.input.borderLight : mainColor.mainColor}
          />
        </Pressable>

        <Pressable
          onPress={() => onChangePage(totalPages)}
          disabled={!canGoNext}
          hitSlop={PAGER_HIT_SLOP}
          accessibilityRole="button"
          accessibilityState={{ disabled: !canGoNext }}
          accessibilityLabel={t('search.pagination.last')}
          style={navPressableStyle(canGoNext)}>
          <Ionicons
            name="play-skip-forward"
            size={iconSize}
            color={!canGoNext ? UIColors.input.borderLight : mainColor.mainColor}
          />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: Spacing.one,
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  /** First + Prev (left) and Next + Last (right): fixed gap, aligned to row edges. */
  edgeCluster: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: PAGER_CLUSTER_GAP,
  },
  /** Ellipsis + page chips: uses remaining width; content centered and can wrap on huge page counts. */
  middleSlot: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'nowrap',
    gap: PAGER_CLUSTER_GAP,
    minWidth: 0,
    paddingHorizontal: 0,
  },
  middleSlotWrap: {
    flexWrap: 'wrap',
    rowGap: PAGER_CLUSTER_GAP,
  },
  navButton: {
    width: 28,
    height: 28,
    borderRadius: 10,
    borderWidth: 1,
    backgroundColor: UIColors.neutral.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navButtonCompact: {
    width: 26,
    height: 26,
  },
  pageButton: {
    borderWidth: 1,
    backgroundColor: UIColors.neutral.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pageButtonSquare: {
    width: 28,
    height: 28,
    borderRadius: 10,
  },
  /** Same corner radius as `navButton` (10); wider only when the label needs it (3+ digits). */
  pageButtonRect: {
    minHeight: 28,
    borderRadius: 10,
  },
  /** Tighter rectangle for 100–999 page indices (your 174–176 case). */
  pageButtonThreeDigitRect: {
    paddingHorizontal: 4,
    minWidth: 26,
  },
  /** Slightly roomier when labels hit 4 digits (1000+ total pages). */
  pageButtonFourDigitRect: {
    paddingHorizontal: 6,
    minWidth: 30,
  },
  /** Horizontal stretch only — thicker caret without mirroring `play` (stable across RN versions). */
  caretNavIconWide: {
    transform: [{ scaleX: 1.28 }],
  },
  ellipsis: {
    minWidth: 10,
    paddingHorizontal: 1,
    fontSize: 13,
    lineHeight: 14,
    textAlign: 'center',
    textAlignVertical: 'center',
    fontWeight: 700,
  },
  buttonDisabled: {
    borderColor: UIColors.input.borderLight,
    backgroundColor: UIColors.state.disabledLight,
    opacity: 0.55,
  },
  buttonPressed: {
    opacity: 0.8,
  },
  buttonText: {
    fontWeight: 700,
    textAlign: 'center',
  },
  buttonTextActive: {
    color: UIColors.neutral.white,
  },
});

