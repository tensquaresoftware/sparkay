import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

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
import { getHeaderBarShadowStyle } from '@/shared/styles/header-bar-shadow';

export function HomeScreen() {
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
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.scrollContent}
      stickyHeaderIndices={[0]}>
      <View
        style={[
          styles.headerBar,
          { paddingTop: insets.top + Spacing.half, backgroundColor: mainColor.mainColor },
          getHeaderBarShadowStyle(isDark, mainColor),
        ]}>
        <View style={styles.headerContent}>
          <View
            style={styles.brandLockup}
            accessible
            accessibilityRole="header"
            accessibilityLabel="Sparkae, home">
            <View style={styles.brandSparklesLift}>
              <Ionicons name="sparkles" size={16} color={UIColors.neutral.white} />
            </View>
            <ThemedText style={styles.headerTitle}>Sparkae</ThemedText>
            <View style={styles.brandSparklesLift}>
              <Ionicons name="sparkles" size={16} color={UIColors.neutral.white} />
            </View>
          </View>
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
        </View>
      </View>
      <ThemedView style={styles.container}>
        <Pressable style={styles.content} onPress={() => setFocusedNoteId(null)}>
          <View style={styles.header}>
            <ThemedText type="small" themeColor="textSecondary" style={styles.slogan}>
              Fan your creative spark !
            </ThemedText>
          </View>

          <View style={styles.actions}>
            <Pressable
              onPress={() => router.push(`/${APP_ROUTES.capture}`)}
              style={({ pressed }) => [
                styles.primaryCta,
                {
                  backgroundColor: pressed ? mainColor.mainColorPressed : mainColor.mainColor,
                },
              ]}>
              <ThemedText style={[styles.primaryCtaText, { color: UIColors.neutral.white }]}>
                Capture Note
              </ThemedText>
            </Pressable>

            <Pressable
              onPress={() => router.push(`/${APP_ROUTES.search}`)}
              style={({ pressed }) => [
                styles.secondaryCta,
                {
                  backgroundColor: pressed ? UIColors.button.darkPressed : UIColors.button.dark,
                  borderColor: pressed ? UIColors.button.darkPressed : UIColors.button.dark,
                },
              ]}>
              <ThemedText type="default" style={[styles.primaryCtaText, { color: UIColors.neutral.white }]}>
                Search Notes
              </ThemedText>
            </Pressable>
          </View>

          <View style={styles.recentSection}>
            <ThemedText type="default" style={styles.sectionTitle}>
              Recent Notes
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
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: Spacing.three,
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
  brandLockup: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  brandSparklesLift: {
    marginTop: -2,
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
  headerContent: {
    minHeight: 24,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  modeToggleGroup: {
    position: 'absolute',
    right: 0,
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
    marginBottom: 0,
  },
  slogan: {
    textAlign: 'center',
    fontStyle: 'italic',
  },
  actions: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  primaryCta: {
    flex: 1,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.two,
  },
  primaryCtaText: {
    fontWeight: 700,
  },
  secondaryCta: {
    flex: 1,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.two,
  },
  recentSection: {
    gap: Spacing.two,
  },
  sectionTitle: {
    fontWeight: 700,
  },
});
