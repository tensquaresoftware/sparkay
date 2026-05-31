import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ScreenScrollLayout } from '@/components/screen-scroll-layout';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing, UIColors } from '@/constants/theme';
import { APP_ROUTES } from '@/shared/constants/app-routes';
import { useRecentNotes } from '@/features/home/store/recent-notes-store';
import { createNoteNavigationSession } from '@/features/notes/store/note-navigation-session-store';
import { ResultsList } from '@/features/search/components/results-list';
import { setListDisplayMode, useListDisplayMode } from '@/features/search/store/list-display-mode-store';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useMainColor } from '@/hooks/use-main-color';
import { HeaderHelpButton } from '@/features/help/components/header-help-button';
import { getHeaderBarShadowStyle } from '@/shared/styles/header-bar-shadow';
import { screenHeaderBarStyles } from '@/shared/styles/screen-header-bar';
import { ScreenHeaderTitle } from '@/shared/styles/screen-header-title';
import { useTranslation } from '@/i18n/use-translation';

export function HomeScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const params = useLocalSearchParams<{ focusedNoteId?: string | string[]; focusTick?: string | string[] }>();
  const focusedFromParams = Array.isArray(params.focusedNoteId) ? params.focusedNoteId[0] : params.focusedNoteId;
  const focusTick = Array.isArray(params.focusTick) ? params.focusTick[0] : params.focusTick;
  const recentNotes = useRecentNotes();
  const insets = useSafeAreaInsets();
  const isDark = useColorScheme() === 'dark';
  const mainColor = useMainColor();
  const listDisplayMode = useListDisplayMode();
  const [focusedNoteId, setFocusedNoteId] = useState<string | null>(null);

  useEffect(() => {
    if (focusedFromParams === undefined) {
      return;
    }
    setFocusedNoteId(focusedFromParams || null);
  }, [focusTick, focusedFromParams]);

  return (
    <ScreenScrollLayout
      contentContainerStyle={styles.scrollContent}
      header={
        <View
          style={[
            screenHeaderBarStyles.bar,
            { paddingTop: insets.top + Spacing.half, backgroundColor: mainColor.mainColor },
            getHeaderBarShadowStyle(isDark, mainColor),
          ]}>
          <View style={screenHeaderBarStyles.content}>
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
            <ScreenHeaderTitle
              style={screenHeaderBarStyles.titleOverlay}
              accessible
              accessibilityRole="header"
              accessibilityLabel={t('home.brandAccessibility')}>
              Sparkay
            </ScreenHeaderTitle>
            <View style={screenHeaderBarStyles.helpSlot}>
              <HeaderHelpButton section="about" accessibilityLabel={t('home.openAboutHelp')} />
            </View>
          </View>
        </View>
      }>
      <ThemedView style={styles.container}>
        <Pressable style={styles.content} onPress={() => setFocusedNoteId(null)}>
          <View style={styles.header}>
            <ThemedText type="small" themeColor="textSecondary" style={styles.slogan}>
              {t('home.slogan')}
            </ThemedText>
          </View>

          <View style={styles.actions}>
            <Pressable
              onPress={() => router.push(`/${APP_ROUTES.capture}`)}
              style={({ pressed }) => [
                styles.actionCta,
                {
                  backgroundColor: pressed ? mainColor.mainColorPressed : mainColor.mainColor,
                },
              ]}>
              <ThemedText style={[styles.actionCtaText, { color: UIColors.neutral.white }]}>
                {t('home.captureNote')}
              </ThemedText>
            </Pressable>

            <Pressable
              onPress={() => router.push(`/${APP_ROUTES.search}`)}
              style={({ pressed }) => [
                styles.actionCta,
                {
                  backgroundColor: pressed ? mainColor.mainColorPressed : mainColor.mainColor,
                },
              ]}>
              <ThemedText style={[styles.actionCtaText, { color: UIColors.neutral.white }]}>
                {t('home.searchNotes')}
              </ThemedText>
            </Pressable>
          </View>

          <View style={styles.recentSection}>
            <ThemedText type="default" style={styles.sectionTitle}>
              {t('home.recentNotes')}
            </ThemedText>
            <ResultsList
              notes={recentNotes}
              variant="recent"
              displayMode={listDisplayMode}
              focusedNoteId={focusedNoteId}
              onPressNote={(note) => {
                const sessionId = createNoteNavigationSession({
                  source: 'home',
                  ids: recentNotes.map((entry) => entry.id),
                  originId: note.id,
                });
                router.push({
                  pathname: `/${APP_ROUTES.note}/${note.id}`,
                  params: {
                    sessionId,
                    from: APP_ROUTES.home,
                    focusedNoteId: note.id,
                    originId: note.id,
                  },
                });
              }}
            />
          </View>
        </Pressable>
      </ThemedView>
    </ScreenScrollLayout>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    paddingBottom: Spacing.three,
  },
  container: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'stretch',
  },
  modeToggleGroup: {
    position: 'absolute',
    left: 0,
    height: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
  },
  modeIconButton: {
    width: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeTogglePressed: {
    opacity: 0.7,
  },
  content: {
    width: '100%',
    maxWidth: 480,
    gap: Spacing.three,
    alignSelf: 'center',
    paddingHorizontal: Spacing.three,
    marginTop: Spacing.one + 5,
  },
  header: {
    gap: Spacing.one,
    alignItems: 'center',
    alignSelf: 'stretch',
    width: '100%',
    marginBottom: 0,
  },
  slogan: {
    alignSelf: 'stretch',
    width: '100%',
    textAlign: 'center',
    fontStyle: 'italic',
    ...(Platform.OS === 'android' ? { textBreakStrategy: 'simple' as const } : null),
  },
  actions: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  actionCta: {
    flex: 1,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.two,
  },
  actionCtaText: {
    fontWeight: 700,
  },
  recentSection: {
    gap: Spacing.two,
  },
  sectionTitle: {
    fontWeight: 700,
  },
});
