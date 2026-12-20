import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ScreenScrollLayout } from '@/components/screen-scroll-layout';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { SystemChevron } from '@/features/tools/components/system-chevron';
import {
  MAIN_COLOR_PRIMARY_HEX,
  MAIN_COLOR_SETTINGS_SWATCH_COLUMNS,
  type MainColorPalette,
  type MainColorPaletteId,
} from '@/constants/main-color-palettes';
import { BottomTabInset, Spacing, UIColors } from '@/constants/theme';
import { MainColorRandomControls } from '@/features/settings/components/main-color-random-controls';
import {
  selectMainColorPaletteId,
  useMainColorPaletteId,
} from '@/features/settings/store/main-color-preference-store';
import {
  setThemePreferenceMode,
  type ThemePreferenceMode,
  useThemePreferenceMode,
} from '@/features/settings/store/theme-preference-store';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useMainColor } from '@/hooks/use-main-color';
import { useTheme } from '@/hooks/use-theme';
import { getHeaderBarShadowStyle } from '@/shared/styles/header-bar-shadow';
import { screenHeaderBarStyles } from '@/shared/styles/screen-header-bar';
import { ScreenHeaderTitle } from '@/shared/styles/screen-header-title';
import {
  setLanguagePreferenceMode,
  useLanguagePreferenceMode,
} from '@/features/settings/store/language-preference-store';
import type { LanguagePreferenceMode } from '@/i18n/types';
import { HeaderHelpButton } from '@/features/help/components/header-help-button';
import { useTranslation } from '@/i18n/use-translation';

/** Inset/gap between controls inside settings blocks (between `Spacing.two` and `Spacing.four`). */
const GRID_GAP = Spacing.three;
const SECTION_BODY_PADDING = Spacing.three;
const SWATCH_CORNER = 14;
const SWATCH_SELECTED_ICON_SIZE = 24;

const THEME_OPTION_MODES: ThemePreferenceMode[] = ['system', 'light', 'dark'];

const LANGUAGE_OPTION_MODES: LanguagePreferenceMode[] = ['system', 'en', 'fr'];

/** Inactive choice buttons (Language / Theme) — same gray in light and dark theme. */
const INACTIVE_SETTINGS_BUTTON_BG = UIColors.noteCards.recent.dark.band;

function getSettingsChoiceButtonColors(isSelected: boolean, mainColor: MainColorPalette) {
  if (isSelected) {
    return {
      backgroundColor: mainColor.mainColor,
      labelColor: UIColors.neutral.white,
    };
  }
  return {
    backgroundColor: INACTIVE_SETTINGS_BUTTON_BG,
    labelColor: UIColors.neutral.white,
  };
}

function SettingsSectionBlock({
  title,
  borderColor,
  backgroundColor,
  titleBarTrailing,
  titleBarStacksAboveBody,
  titleBarPaddingRight,
  children,
}: {
  title: string;
  borderColor: string;
  backgroundColor: string;
  titleBarTrailing?: ReactNode;
  /** When true, title bar (and overlays like interval menus) paint above section body content. */
  titleBarStacksAboveBody?: boolean;
  titleBarPaddingRight?: number;
  children: ReactNode;
}) {
  return (
    <ThemedView
      type="backgroundElement"
      style={[styles.sectionCard, { borderColor, backgroundColor }]}>
      <View
        style={[
          styles.sectionTitleBar,
          {
            backgroundColor: borderColor,
            paddingRight: titleBarPaddingRight ?? Spacing.two,
          },
          titleBarStacksAboveBody ? styles.sectionTitleBarAboveBody : null,
        ]}>
        <ThemedText
          type="smallBold"
          style={styles.sectionTitleBarText}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.8}>
          {title}
        </ThemedText>
        {titleBarTrailing ? <View style={styles.sectionTitleTrailing}>{titleBarTrailing}</View> : null}
      </View>
      <View style={styles.sectionBody}>{children}</View>
    </ThemedView>
  );
}

export function SystemSettingsScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const isDark = useColorScheme() === 'dark';
  const mainColor = useMainColor();
  const recentCard = isDark ? UIColors.noteCards.recent.dark : UIColors.noteCards.recent.light;
  const selectedPaletteId = useMainColorPaletteId();
  const themePreferenceMode = useThemePreferenceMode();
  const languagePreferenceMode = useLanguagePreferenceMode();

  const themeOptions = THEME_OPTION_MODES.map((mode) => ({
    mode,
    label:
      mode === 'system'
        ? t('system.settings.themeSystem')
        : mode === 'light'
          ? t('system.settings.themeLight')
          : t('system.settings.themeDark'),
  }));

  const languageOptions = LANGUAGE_OPTION_MODES.map((mode) => ({
    mode,
    label:
      mode === 'system'
        ? t('system.settings.languageSystem')
        : mode === 'en'
          ? t('system.settings.languageEnglish')
          : t('system.settings.languageFrench'),
  }));
  const sectionAccentColor = recentCard.band;
  const pageBackground = theme.background;
  const blockBackground = recentCard.background;
  const scrollBottomPadding = BottomTabInset + insets.bottom + Spacing.three;

  return (
    <ScreenScrollLayout
      style={{ backgroundColor: pageBackground }}
      contentContainerStyle={[
        styles.scrollContent,
        { backgroundColor: pageBackground, paddingBottom: scrollBottomPadding },
      ]}
      header={
        <View
          style={[
            screenHeaderBarStyles.bar,
            { paddingTop: insets.top + Spacing.half, backgroundColor: mainColor.mainColor },
            getHeaderBarShadowStyle(isDark, mainColor),
          ]}>
          <View style={[screenHeaderBarStyles.row, styles.headerRow]}>
            <Pressable
              onPress={() => router.back()}
              accessibilityRole="button"
              accessibilityLabel={t('common.back')}
              hitSlop={12}
              style={({ pressed }) => [
                screenHeaderBarStyles.headerBackButton,
                pressed ? styles.headerBackPressed : null,
              ]}>
              <SystemChevron direction="back" color={UIColors.neutral.white} />
              <ThemedText style={screenHeaderBarStyles.headerBackLabel}>{t('common.back')}</ThemedText>
            </Pressable>
            <ScreenHeaderTitle
              style={screenHeaderBarStyles.titleOverlay}
              accessibilityRole="header"
              accessibilityLabel={t('system.settings.title')}>
              {t('system.settings.title')}
            </ScreenHeaderTitle>
            <View style={screenHeaderBarStyles.helpSlot}>
              <HeaderHelpButton
                section="userInterface"
                accessibilityLabel={t('system.settings.openUserInterfaceHelp')}
              />
            </View>
          </View>
        </View>
      }>
      <ThemedView style={[styles.container, { backgroundColor: pageBackground }]}>
        <View style={styles.content}>
          <SettingsSectionBlock
            title={t('system.settings.languageSection')}
            borderColor={sectionAccentColor}
            backgroundColor={blockBackground}>
            <View style={styles.choiceRow}>
              {languageOptions.map((option) => {
                const isSelected = languagePreferenceMode === option.mode;
                const colors = getSettingsChoiceButtonColors(isSelected, mainColor);
                return (
                  <Pressable
                    key={option.mode}
                    onPress={() => setLanguagePreferenceMode(option.mode)}
                    accessibilityRole="button"
                    accessibilityLabel={`${option.label}${isSelected ? t('common.selectedSuffix') : ''}`}
                    accessibilityState={{ selected: isSelected }}
                    style={({ pressed }) => [
                      styles.choiceButton,
                      { backgroundColor: colors.backgroundColor },
                      pressed ? styles.choiceButtonPressed : null,
                    ]}>
                    <ThemedText type="smallBold" style={{ color: colors.labelColor }}>
                      {option.label}
                    </ThemedText>
                  </Pressable>
                );
              })}
            </View>
          </SettingsSectionBlock>

          <SettingsSectionBlock
            title={t('system.settings.themeSection')}
            borderColor={sectionAccentColor}
            backgroundColor={blockBackground}>
            <View style={styles.choiceRow}>
              {themeOptions.map((option) => {
                const isSelected = themePreferenceMode === option.mode;
                const colors = getSettingsChoiceButtonColors(isSelected, mainColor);
                return (
                  <Pressable
                    key={option.mode}
                    onPress={() => setThemePreferenceMode(option.mode)}
                    accessibilityRole="button"
                    accessibilityLabel={t('system.settings.themeAccessibility', {
                      label: option.label,
                    }) + (isSelected ? t('common.selectedSuffix') : '')}
                    accessibilityState={{ selected: isSelected }}
                    style={({ pressed }) => [
                      styles.choiceButton,
                      { backgroundColor: colors.backgroundColor },
                      pressed ? styles.choiceButtonPressed : null,
                    ]}>
                    <ThemedText type="smallBold" style={{ color: colors.labelColor }}>
                      {option.label}
                    </ThemedText>
                  </Pressable>
                );
              })}
            </View>
          </SettingsSectionBlock>

          <SettingsSectionBlock
            title={t('system.settings.mainColorSection')}
            borderColor={sectionAccentColor}
            backgroundColor={blockBackground}
            titleBarStacksAboveBody
            titleBarPaddingRight={Spacing.one}
            titleBarTrailing={<MainColorRandomControls />}>
              <View style={styles.swatchGrid}>
                {MAIN_COLOR_SETTINGS_SWATCH_COLUMNS.map((column, columnIndex) => (
                  <View key={columnIndex} style={styles.swatchColumn}>
                    {column.map((paletteId) => {
                      const isSelected = paletteId === selectedPaletteId;
                      const swatchHex = MAIN_COLOR_PRIMARY_HEX[paletteId];
                      const swatchLabel = t(`mainColor.${paletteId as MainColorPaletteId}`);
                      return (
                        <Pressable
                          key={paletteId}
                          onPress={() => selectMainColorPaletteId(paletteId)}
                          accessibilityRole="button"
                          accessibilityLabel={`${swatchLabel}${isSelected ? t('common.selectedSuffix') : ''}`}
                          accessibilityState={{ selected: isSelected }}
                          style={({ pressed }) => [
                            styles.swatchCell,
                            pressed ? styles.swatchButtonPressed : null,
                          ]}>
                          <View style={[styles.swatchColor, { backgroundColor: swatchHex }]}>
                            {isSelected ? (
                              <Ionicons
                                name="sparkles"
                                size={SWATCH_SELECTED_ICON_SIZE}
                                color={UIColors.neutral.white}
                                pointerEvents="none"
                              />
                            ) : null}
                          </View>
                        </Pressable>
                      );
                    })}
                  </View>
                ))}
              </View>
          </SettingsSectionBlock>
        </View>
      </ThemedView>
    </ScreenScrollLayout>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
  },
  container: {
    alignItems: 'stretch',
  },
  headerRow: {
    position: 'relative',
  },
  headerBackPressed: {
    opacity: 0.85,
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
  },
  sectionTitleBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
    paddingLeft: Spacing.two,
    paddingVertical: Spacing.one,
  },
  sectionTitleBarAboveBody: {
    position: 'relative',
    zIndex: 10,
    elevation: 10,
  },
  sectionTitleBarText: {
    flex: 1,
    color: UIColors.neutral.white,
    letterSpacing: 0.6,
  },
  sectionTitleTrailing: {
    flexShrink: 0,
  },
  sectionBody: {
    zIndex: 0,
    paddingHorizontal: SECTION_BODY_PADDING,
    paddingTop: SECTION_BODY_PADDING,
    paddingBottom: SECTION_BODY_PADDING,
    gap: SECTION_BODY_PADDING,
  },
  choiceRow: {
    flexDirection: 'row',
    alignSelf: 'stretch',
    gap: GRID_GAP,
  },
  choiceButton: {
    flex: 1,
    minHeight: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.one,
    paddingVertical: Spacing.two,
  },
  choiceButtonPressed: {
    opacity: 0.85,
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
  swatchColor: {
    flex: 1,
    borderRadius: SWATCH_CORNER,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
