import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ScreenScrollLayout } from '@/components/screen-scroll-layout';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, Colors, Spacing, UIColors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useMainColor } from '@/hooks/use-main-color';
import { useTheme } from '@/hooks/use-theme';
import { getHeaderBarShadowStyle } from '@/shared/styles/header-bar-shadow';
import { screenHeaderBarStyles } from '@/shared/styles/screen-header-bar';
import { ScreenHeaderTitle } from '@/shared/styles/screen-header-title';
import { SystemChevron } from '@/features/tools/components/system-chevron';
import { useTranslation } from '@/i18n/use-translation';

function getAppDisplayVersion(): string {
  const jsVersion = Constants.expoConfig?.version;
  const nativeVersion = Constants.nativeApplicationVersion;
  if (jsVersion && nativeVersion && jsVersion !== nativeVersion) {
    return `${nativeVersion} (JS ${jsVersion})`;
  }
  return jsVersion ?? nativeVersion ?? '—';
}

type HubRow = {
  id: 'settings' | 'database' | 'debug';
  titleKey: string;
  subtitleKey: string;
  href: '/tools/settings' | '/tools/database' | '/tools/debug';
};

const HUB_ROWS: HubRow[] = [
  {
    id: 'settings',
    titleKey: 'system.hub.settingsTitle',
    subtitleKey: 'system.hub.settingsSubtitle',
    href: '/tools/settings',
  },
  {
    id: 'database',
    titleKey: 'system.hub.databaseTitle',
    subtitleKey: 'system.hub.databaseSubtitle',
    href: '/tools/database',
  },
  {
    id: 'debug',
    titleKey: 'system.hub.debugTitle',
    subtitleKey: 'system.hub.debugSubtitle',
    href: '/tools/debug',
  },
];

export function SystemHubScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const isDark = useColorScheme() === 'dark';
  const mainColor = useMainColor();
  const pageBackground =
    theme.background === Colors.dark.background
      ? Colors.dark.backgroundSelected
      : Colors.light.background;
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
          <View style={screenHeaderBarStyles.content}>
            <ScreenHeaderTitle style={screenHeaderBarStyles.titleOverlay}>
              {t('system.title')}
            </ScreenHeaderTitle>
          </View>
        </View>
      }>
      <ThemedView style={[styles.container, { backgroundColor: pageBackground }]}>
        <View style={styles.content}>
          <View style={styles.pageIntro}>
            <ThemedText type="small" themeColor="textSecondary" style={styles.versionCaption}>
              {t('common.version', { version: getAppDisplayVersion() })}
            </ThemedText>
          </View>

          <ThemedView type="backgroundElement" style={styles.hubCard}>
            {HUB_ROWS.map((row, index) => {
              const title = t(row.titleKey);
              return (
              <Pressable
                key={row.id}
                onPress={() => router.push(row.href)}
                accessibilityRole="button"
                accessibilityLabel={t('common.openSection', { title })}
                style={({ pressed }) => [
                  styles.hubRow,
                  index < HUB_ROWS.length - 1 ? styles.hubRowBorder : null,
                  pressed ? styles.hubRowPressed : null,
                ]}>
                <View style={styles.hubRowText}>
                  <ThemedText type="smallBold" style={styles.hubRowTitle}>
                    {title}
                  </ThemedText>
                  <ThemedText type="small" themeColor="textSecondary">
                    {t(row.subtitleKey)}
                  </ThemedText>
                </View>
                <SystemChevron
                  direction="forward"
                  color={row.id === 'debug' ? UIColors.feedback.error : mainColor.mainColor}
                />
              </Pressable>
            );
            })}
          </ThemedView>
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
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'stretch',
  },
  content: {
    width: '100%',
    maxWidth: 480,
    gap: Spacing.three,
    alignSelf: 'center',
    paddingHorizontal: Spacing.three,
    marginTop: Spacing.one + 5,
  },
  pageIntro: {
    gap: Spacing.one,
    alignItems: 'center',
  },
  versionCaption: {
    textAlign: 'center',
    fontStyle: 'italic',
  },
  hubCard: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: UIColors.input.borderLight,
    overflow: 'hidden',
  },
  hubRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.two + 2,
    gap: Spacing.two,
    minHeight: 56,
  },
  hubRowBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: UIColors.input.borderLight,
  },
  hubRowPressed: {
    opacity: 0.88,
  },
  hubRowText: {
    flex: 1,
    gap: 4,
    minWidth: 0,
  },
  hubRowTitle: {
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
});
