import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { ThemedText } from '@/components/themed-text';
import { Spacing, UIColors } from '@/constants/theme';

type PaginationControlsProps = {
  currentPage: number;
  totalPages: number;
  onChangePage: (page: number) => void;
};

export function PaginationControls({ currentPage, totalPages, onChangePage }: PaginationControlsProps) {
  if (totalPages <= 1) {
    return null;
  }

  const maxVisiblePages = 4;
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

  return (
    <View style={styles.container}>
      <Pressable
        onPress={() => onChangePage(1)}
        disabled={!canGoPrevious}
        accessibilityRole="button"
        accessibilityState={{ disabled: !canGoPrevious }}
        accessibilityLabel="Go to first page"
        style={({ pressed }) => [
          styles.navButton,
          !canGoPrevious ? styles.buttonDisabled : null,
          pressed ? styles.buttonPressed : null,
        ]}>
        <Ionicons name="play-skip-back" size={14} color={!canGoPrevious ? UIColors.input.borderLight : UIColors.brand.primary} />
      </Pressable>

      <Pressable
        onPress={() => onChangePage(Math.max(1, currentPage - 1))}
        disabled={!canGoPrevious}
        accessibilityRole="button"
        accessibilityState={{ disabled: !canGoPrevious }}
        accessibilityLabel="Go to previous page"
        style={({ pressed }) => [
          styles.navButton,
          !canGoPrevious ? styles.buttonDisabled : null,
          pressed ? styles.buttonPressed : null,
        ]}>
        <Ionicons
          name="play"
          size={14}
          style={styles.previousTriangleIcon}
          color={!canGoPrevious ? UIColors.input.borderLight : UIColors.brand.primary}
        />
      </Pressable>

      {hasLeftEllipsis ? <ThemedText style={styles.ellipsis}>...</ThemedText> : null}

      {pages.map((page) => {
        const isActive = page === currentPage;
        return (
          <Pressable
            key={page}
            onPress={() => onChangePage(page)}
            accessibilityRole="button"
            accessibilityLabel={`Go to page ${page}`}
            style={({ pressed }) => [
              styles.pageButton,
              isActive ? styles.pageButtonActive : null,
              pressed ? styles.buttonPressed : null,
            ]}>
            <ThemedText style={[styles.buttonText, isActive ? styles.buttonTextActive : null]}>{page}</ThemedText>
          </Pressable>
        );
      })}

      {hasRightEllipsis ? <ThemedText style={styles.ellipsis}>...</ThemedText> : null}

      <Pressable
        onPress={() => onChangePage(Math.min(totalPages, currentPage + 1))}
        disabled={!canGoNext}
        accessibilityRole="button"
        accessibilityState={{ disabled: !canGoNext }}
        accessibilityLabel="Go to next page"
        style={({ pressed }) => [
          styles.navButton,
          !canGoNext ? styles.buttonDisabled : null,
          pressed ? styles.buttonPressed : null,
        ]}>
        <Ionicons
          name="play"
          size={14}
          style={styles.nextTriangleIcon}
          color={!canGoNext ? UIColors.input.borderLight : UIColors.brand.primary}
        />
      </Pressable>

      <Pressable
        onPress={() => onChangePage(totalPages)}
        disabled={!canGoNext}
        accessibilityRole="button"
        accessibilityState={{ disabled: !canGoNext }}
        accessibilityLabel="Go to last page"
        style={({ pressed }) => [
          styles.navButton,
          !canGoNext ? styles.buttonDisabled : null,
          pressed ? styles.buttonPressed : null,
        ]}>
        <Ionicons name="play-skip-forward" size={14} color={!canGoNext ? UIColors.input.borderLight : UIColors.brand.primary} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: Spacing.one,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  navButton: {
    width: 28,
    height: 28,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: UIColors.brand.primary,
    backgroundColor: UIColors.neutral.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pageButton: {
    width: 28,
    height: 28,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: UIColors.brand.primary,
    backgroundColor: UIColors.neutral.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pageButtonActive: {
    backgroundColor: UIColors.brand.primary,
  },
  previousTriangleIcon: {
    transform: [{ scaleX: -1 }, { translateX: 1 }],
  },
  nextTriangleIcon: {
    transform: [{ translateX: 1 }],
  },
  ellipsis: {
    minWidth: 14,
    textAlign: 'center',
    color: UIColors.brand.primary,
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
    color: UIColors.brand.primary,
    fontWeight: 700,
  },
  buttonTextActive: {
    color: UIColors.neutral.white,
  },
});

