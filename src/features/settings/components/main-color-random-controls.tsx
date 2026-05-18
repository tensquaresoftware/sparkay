import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing, UIColors } from '@/constants/theme';
import {
  MAIN_COLOR_RANDOM_PLUS_INTERVAL_OPTIONS,
  cycleMainColorRandomMode,
  setMainColorRandomPlusIntervalMinutes,
  useMainColorRandomMode,
  useMainColorRandomPlusIntervalMinutes,
  type MainColorRandomMode,
  type MainColorRandomPlusIntervalMinutes,
} from '@/features/settings/store/main-color-preference-store';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useTranslation } from '@/i18n/use-translation';

const CAPSULE_LABEL_COLOR_ACTIVE = UIColors.neutral.black;

/** Matches `sectionTitleBar` vertical padding on the color settings block. */
const COLOR_TITLE_BAR_INSET = Spacing.one;

function getInactiveCapsuleBackground(isDark: boolean) {
  return isDark ? UIColors.icon.inactiveOnRecentDarkBar : UIColors.icon.inactiveOnRecentLightBar;
}

function getInactiveCapsuleLabelColor(isDark: boolean) {
  return isDark
    ? UIColors.state.inactiveCapsuleLabelOnGrayFillDark
    : UIColors.state.inactiveCapsuleLabelOnGrayFillLight;
}

function getRandomColorCapsuleAccessibility(
  mode: MainColorRandomMode,
  t: ReturnType<typeof useTranslation>['t']
) {
  if (mode === 'random') {
    return t('system.settings.randomColorRandomAccessibility');
  }
  if (mode === 'randomPlus') {
    return t('system.settings.randomColorRandomPlusAccessibility');
  }
  return t('system.settings.randomColorOffAccessibility');
}

function SettingsCapsule({
  label,
  isActive,
  inactiveBackgroundColor,
  inactiveLabelColor,
  onPress,
  accessibilityLabel,
}: {
  label: string;
  isActive: boolean;
  inactiveBackgroundColor: string;
  inactiveLabelColor: string;
  onPress: () => void;
  accessibilityLabel: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected: isActive }}
      style={({ pressed }) => [
        styles.capsule,
        isActive
          ? styles.capsuleActive
          : { backgroundColor: inactiveBackgroundColor },
        pressed ? styles.capsulePressed : null,
      ]}>
      <ThemedText
        type="small"
        allowFontScaling={false}
        maxFontSizeMultiplier={1}
        style={[
          styles.capsuleLabel,
          { color: isActive ? CAPSULE_LABEL_COLOR_ACTIVE : inactiveLabelColor },
        ]}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

function MainColorRandomPlusIntervalDropdown() {
  const { t } = useTranslation();
  const intervalMinutes = useMainColorRandomPlusIntervalMinutes();
  const [isOpen, setIsOpen] = useState(false);

  function handleSelect(minutes: MainColorRandomPlusIntervalMinutes) {
    setMainColorRandomPlusIntervalMinutes(minutes);
    setIsOpen(false);
  }

  return (
    <View style={styles.intervalDropdownRoot}>
      <Pressable
        onPress={() => setIsOpen((open) => !open)}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel={t('system.settings.randomPlusIntervalMenuAccessibility', {
          minutes: intervalMinutes,
        })}
        accessibilityState={{ expanded: isOpen }}
        style={({ pressed }) => [
          styles.capsule,
          styles.capsuleActive,
          pressed ? styles.capsulePressed : null,
        ]}>
        <ThemedText
          type="small"
          allowFontScaling={false}
          maxFontSizeMultiplier={1}
          style={[styles.capsuleLabel, styles.intervalCapsuleLabel]}>
          {t('system.settings.randomPlusIntervalOption', { minutes: intervalMinutes })}
        </ThemedText>
        <Ionicons
          name={isOpen ? 'chevron-up' : 'chevron-down'}
          size={12}
          color={CAPSULE_LABEL_COLOR_ACTIVE}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        />
      </Pressable>
      {isOpen ? (
        <View style={styles.intervalMenu}>
          {MAIN_COLOR_RANDOM_PLUS_INTERVAL_OPTIONS.map((minutes) => {
            const isSelected = minutes === intervalMinutes;
            return (
              <Pressable
                key={minutes}
                onPress={() => handleSelect(minutes)}
                accessibilityRole="button"
                accessibilityLabel={
                  t('system.settings.randomPlusIntervalOption', { minutes }) +
                  (isSelected ? t('common.selectedSuffix') : '')
                }
                accessibilityState={{ selected: isSelected }}
                style={({ pressed }) => [
                  styles.intervalMenuItem,
                  isSelected ? styles.intervalMenuItemSelected : null,
                  pressed ? styles.capsulePressed : null,
                ]}>
                <ThemedText
                  type="small"
                  allowFontScaling={false}
                  maxFontSizeMultiplier={1}
                  style={[
                    styles.intervalMenuItemLabel,
                    { color: isSelected ? CAPSULE_LABEL_COLOR_ACTIVE : UIColors.neutral.white },
                  ]}>
                  {t('system.settings.randomPlusIntervalOption', { minutes })}
                </ThemedText>
              </Pressable>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}

export function MainColorRandomControls() {
  const { t } = useTranslation();
  const isDark = useColorScheme() === 'dark';
  const randomMode = useMainColorRandomMode();
  const inactiveBackgroundColor = getInactiveCapsuleBackground(isDark);
  const inactiveLabelColor = getInactiveCapsuleLabelColor(isDark);
  const isActive = randomMode !== 'off';
  const randomLabel = t('system.settings.randomColorRandom');
  const randomPlusLabel = t('system.settings.randomColorRandomPlus');
  const capsuleLabel = randomMode === 'randomPlus' ? randomPlusLabel : randomLabel;

  return (
    <View style={styles.controlsRow}>
      {randomMode === 'randomPlus' ? (
        <MainColorRandomPlusIntervalDropdown />
      ) : null}
      <SettingsCapsule
        label={capsuleLabel}
        isActive={isActive}
        inactiveBackgroundColor={inactiveBackgroundColor}
        inactiveLabelColor={inactiveLabelColor}
        onPress={cycleMainColorRandomMode}
        accessibilityLabel={getRandomColorCapsuleAccessibility(randomMode, t)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: COLOR_TITLE_BAR_INSET,
    flexShrink: 0,
  },
  capsule: {
    minHeight: 22,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    paddingHorizontal: 8,
    paddingVertical: 3,
    gap: 3,
  },
  capsuleActive: {
    backgroundColor: UIColors.neutral.white,
  },
  capsulePressed: {
    opacity: 0.85,
  },
  capsuleLabel: {
    fontWeight: '700',
    fontSize: 10,
    lineHeight: 12,
    letterSpacing: 0.2,
  },
  intervalCapsuleLabel: {
    color: CAPSULE_LABEL_COLOR_ACTIVE,
  },
  intervalDropdownRoot: {
    position: 'relative',
    zIndex: 30,
    elevation: 30,
  },
  intervalMenu: {
    position: 'absolute',
    top: '100%',
    right: 0,
    marginTop: Spacing.one,
    minWidth: 88,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: UIColors.icon.inactiveOnRecentDarkBar,
    backgroundColor: UIColors.icon.inactiveOnRecentDarkBar,
    overflow: 'hidden',
    zIndex: 40,
    elevation: 40,
  },
  intervalMenuItem: {
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
  },
  intervalMenuItemSelected: {
    backgroundColor: UIColors.neutral.white,
  },
  intervalMenuItemLabel: {
    fontWeight: '600',
    fontSize: 11,
    lineHeight: 14,
  },
});
