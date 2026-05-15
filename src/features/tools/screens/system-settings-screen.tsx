import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { SystemChevronDisc } from '@/features/tools/components/system-chevron-disc';
import {
  MAIN_COLOR_LABELS,
  MAIN_COLOR_PRIMARY_HEX,
  MAIN_COLOR_SETTINGS_SWATCH_COLUMNS,
} from '@/constants/main-color-palettes';
import { BottomTabInset, Colors, Spacing, UIColors } from '@/constants/theme';
import {
  setMainColorPaletteId,
  useMainColorPaletteId,
} from '@/features/settings/store/main-color-preference-store';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useMainColor } from '@/hooks/use-main-color';
import { useTheme } from '@/hooks/use-theme';
import { getHeaderBarShadowStyle } from '@/shared/styles/header-bar-shadow';

const GRID_GAP = Spacing.two;
const SWATCH_CORNER = 14;
/** Transparent inset between focus ring and swatch fill when selected. */
const SWATCH_FOCUS_RING_GAP = Spacing.half;
const SWATCH_INNER_RADIUS_DEFAULT = SWATCH_CORNER - 1;
const SWATCH_INNER_RADIUS_SELECTED = SWATCH_CORNER - 3 - SWATCH_FOCUS_RING_GAP;

export function SystemSettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const isDark = useColorScheme() === 'dark';
  const mainColor = useMainColor();
  const selectedPaletteId = useMainColorPaletteId();
  const swatchSelectedBorder = isDark ? UIColors.neutral.white : UIColors.neutral.black;
  const pageBackground =
    theme.background === Colors.dark.background ? Colors.dark.backgroundSelected : Colors.light.backgroundElement;
  const scrollBottomPadding = BottomTabInset + insets.bottom + Spacing.three;

  return (
    <ScrollView
      style={[styles.scroll, { backgroundColor: pageBackground }]}
      contentContainerStyle={[
        styles.scrollContent,
        { backgroundColor: pageBackground, paddingBottom: scrollBottomPadding },
      ]}
      stickyHeaderIndices={[0]}>
      <View
        style={[
          styles.headerBar,
          { paddingTop: insets.top + Spacing.half, backgroundColor: mainColor.mainColor },
          getHeaderBarShadowStyle(isDark, mainColor),
        ]}>
        <View style={styles.headerRow}>
          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="Back to System"
            hitSlop={12}
            style={({ pressed }) => [styles.headerBack, pressed ? styles.headerBackPressed : null]}>
            <SystemChevronDisc direction="back" mainColor={mainColor.mainColor} appearance="subPage" />
            <ThemedText style={styles.headerBackLabel}>System</ThemedText>
          </Pressable>
          <ThemedText style={styles.headerTitle} pointerEvents="none">
            Settings
          </ThemedText>
        </View>
      </View>
      <ThemedView style={[styles.container, { backgroundColor: pageBackground }]}>
        <View style={styles.content}>
          <ThemedText type="smallBold" style={styles.sectionTitle}>
            Primary color
          </ThemedText>
          <View style={styles.swatchGrid}>
            {MAIN_COLOR_SETTINGS_SWATCH_COLUMNS.map((column, columnIndex) => (
              <View key={columnIndex} style={styles.swatchColumn}>
                {column.map((paletteId) => {
                  const isSelected = paletteId === selectedPaletteId;
                  const swatchHex = MAIN_COLOR_PRIMARY_HEX[paletteId];
                  return (
                    <Pressable
                      key={paletteId}
                      onPress={() => setMainColorPaletteId(paletteId)}
                      accessibilityRole="button"
                      accessibilityLabel={`${MAIN_COLOR_LABELS[paletteId]}${isSelected ? ', selected' : ''}`}
                      accessibilityState={{ selected: isSelected }}
                      style={({ pressed }) => [
                        styles.swatchCell,
                        pressed ? styles.swatchButtonPressed : null,
                      ]}>
                      <View
                        style={[
                          styles.swatchChrome,
                          isSelected
                            ? {
                                borderWidth: 3,
                                borderColor: swatchSelectedBorder,
                                padding: SWATCH_FOCUS_RING_GAP,
                              }
                            : {
                                borderWidth: 1,
                                borderColor: UIColors.input.borderLight,
                                padding: 0,
                              },
                        ]}>
                        <View
                          style={[
                            styles.swatchColor,
                            {
                              backgroundColor: swatchHex,
                              borderRadius: isSelected ? SWATCH_INNER_RADIUS_SELECTED : SWATCH_INNER_RADIUS_DEFAULT,
                            },
                          ]}
                        />
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            ))}
          </View>
        </View>
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  container: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'stretch',
  },
  headerBar: {
    paddingBottom: Spacing.one + 7,
    paddingHorizontal: Spacing.three,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 28,
  },
  headerBack: {
    position: 'absolute',
    left: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    paddingVertical: Spacing.half,
    paddingRight: Spacing.one,
  },
  headerBackPressed: {
    opacity: 0.85,
  },
  headerBackLabel: {
    color: UIColors.neutral.white,
    fontSize: 16,
    fontWeight: '600',
  },
  headerTitle: {
    position: 'absolute',
    left: 0,
    right: 0,
    color: UIColors.neutral.white,
    textAlign: 'center',
    fontSize: 18,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    fontWeight: '700',
    marginTop: -1,
  },
  content: {
    width: '100%',
    maxWidth: 480,
    gap: Spacing.two,
    alignSelf: 'center',
    paddingHorizontal: Spacing.three,
    marginTop: Spacing.one + 5,
  },
  sectionTitle: {
    alignSelf: 'stretch',
    textAlign: 'center',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  swatchGrid: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: GRID_GAP,
    alignSelf: 'stretch',
  },
  swatchColumn: {
    flex: 1,
    flexDirection: 'column',
    minWidth: 0,
    gap: GRID_GAP,
  },
  swatchButtonPressed: {
    opacity: 0.85,
  },
  swatchCell: {
    width: '100%',
    aspectRatio: 1,
  },
  swatchChrome: {
    flex: 1,
    borderRadius: SWATCH_CORNER,
    overflow: 'hidden',
  },
  swatchColor: {
    flex: 1,
  },
});
