import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, Colors, Spacing, UIColors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useMainColor } from '@/hooks/use-main-color';
import { useTheme } from '@/hooks/use-theme';
import { getHeaderBarShadowStyle } from '@/shared/styles/header-bar-shadow';
import { SystemChevronDisc } from '@/features/tools/components/system-chevron-disc';
import { useTranslation } from '@/i18n/use-translation';

const appDisplayVersion = Constants.expoConfig?.version ?? '—';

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
        <ThemedText style={styles.headerTitle}>{t('system.title')}</ThemedText>
      </View>
      <ThemedView style={[styles.container, { backgroundColor: pageBackground }]}>
        <View style={styles.content}>
          <View style={styles.pageIntro}>
            <ThemedText type="small" themeColor="textSecondary" style={styles.versionCaption}>
              {t('common.version', { version: appDisplayVersion })}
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
                <SystemChevronDisc
                  direction="forward"
                  mainColor={mainColor.mainColor}
                  appearance="hub"
                  discColor={row.id === 'debug' ? UIColors.feedback.error : undefined}
                />
              </Pressable>
            );
            })}
          </ThemedView>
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
  headerTitle: {
    color: UIColors.neutral.white,
    textAlign: 'center',
    fontSize: 18,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    fontWeight: 700,
    marginTop: -1,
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
