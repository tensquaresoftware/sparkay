import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { Spacing, UIColors } from '@/constants/theme';
import { setListDisplayMode, useListDisplayMode } from '@/features/search/store/list-display-mode-store';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useMainColor } from '@/hooks/use-main-color';
import { getHeaderBarShadowStyle } from '@/shared/styles/header-bar-shadow';
import { screenHeaderBarStyles } from '@/shared/styles/screen-header-bar';
import { ScreenHeaderTitle } from '@/shared/styles/screen-header-title';
import { useTranslation } from '@/i18n/use-translation';

function SearchHeaderModeToggle() {
  const mainColor = useMainColor();
  const listDisplayMode = useListDisplayMode();
  return (
    <View style={styles.modeToggleGroup}>
      <Pressable
        onPress={() => setListDisplayMode('infinite')}
        hitSlop={8}
        style={({ pressed }) => [styles.modeIconButton, pressed ? styles.modeTogglePressed : null]}>
        <Ionicons
          name="swap-vertical-outline"
          size={17}
          color={listDisplayMode === 'infinite' ? UIColors.neutral.white : mainColor.mainColorSubdued}
        />
      </Pressable>
      <Pressable
        onPress={() => setListDisplayMode('pagination')}
        hitSlop={8}
        style={({ pressed }) => [styles.modeIconButton, pressed ? styles.modeTogglePressed : null]}>
        <Ionicons
          name="grid"
          size={15}
          color={listDisplayMode === 'pagination' ? UIColors.neutral.white : mainColor.mainColorSubdued}
        />
      </Pressable>
    </View>
  );
}

function SearchHeaderMatchBadge({
  matchingCount,
  hasQuery,
}: {
  matchingCount: number;
  hasQuery: boolean;
}) {
  const mainColor = useMainColor();
  const shouldShowInspirationSpark = hasQuery && matchingCount > 0;
  const headerMatchDisplayCount = shouldShowInspirationSpark ? matchingCount : 0;
  const headerBadgeUsesCapsule = shouldShowInspirationSpark && String(matchingCount).length >= 3;

  return (
    <View style={styles.inspirationHeaderIndicator}>
      <View style={styles.sparklesIconLift}>
        <Ionicons
          name="sparkles"
          size={15}
          color={shouldShowInspirationSpark ? UIColors.neutral.white : mainColor.mainColorSubdued}
        />
      </View>
      <View
        style={[
          styles.headerMatchCountBadge,
          headerBadgeUsesCapsule ? styles.headerMatchCountCapsule : styles.headerMatchCountCircle,
          shouldShowInspirationSpark
            ? styles.headerMatchCountBadgeActive
            : { backgroundColor: mainColor.mainColorSubdued },
        ]}>
        <ThemedText type="small" style={[styles.headerMatchCountText, { color: mainColor.mainColor }]}>
          {headerMatchDisplayCount}
        </ThemedText>
      </View>
    </View>
  );
}

export function SearchHeader({
  matchingCount,
  hasQuery,
}: {
  matchingCount: number;
  hasQuery: boolean;
}) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const isDark = useColorScheme() === 'dark';
  const mainColor = useMainColor();

  return (
    <View
      style={[
        screenHeaderBarStyles.bar,
        { paddingTop: insets.top + Spacing.half, backgroundColor: mainColor.mainColor },
        getHeaderBarShadowStyle(isDark, mainColor),
      ]}>
      <View style={screenHeaderBarStyles.content}>
        <SearchHeaderModeToggle />
        <ScreenHeaderTitle style={screenHeaderBarStyles.titleOverlay}>{t('search.title')}</ScreenHeaderTitle>
        <SearchHeaderMatchBadge matchingCount={matchingCount} hasQuery={hasQuery} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  modeToggleGroup: {
    position: 'absolute',
    left: 0,
    height: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
  },
  inspirationHeaderIndicator: {
    position: 'absolute',
    right: 0,
    height: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingTop: 1,
  },
  sparklesIconLift: { marginTop: -2 },
  headerMatchCountBadge: { alignItems: 'center', justifyContent: 'center', marginTop: -1 },
  headerMatchCountCircle: { width: 18, height: 18, borderRadius: 9 },
  headerMatchCountCapsule: {
    minHeight: 18,
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 999,
  },
  headerMatchCountBadgeActive: { backgroundColor: UIColors.neutral.white },
  headerMatchCountText: { fontWeight: 700, fontSize: 10, lineHeight: 10, marginTop: 2 },
  modeIconButton: { width: 18, height: 18, alignItems: 'center', justifyContent: 'center' },
  modeTogglePressed: { opacity: 0.7 },
});
