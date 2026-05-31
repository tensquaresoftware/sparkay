import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { ScreenScrollLayout } from '@/components/screen-scroll-layout';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { DismissKeyboardPressable } from '@/components/ui/dismiss-keyboard-pressable';
import { Colors, Spacing, UIColors } from '@/constants/theme';
import { useSearchNotes } from '@/features/search/hooks/use-search-notes';
import { createNoteNavigationSession } from '@/features/notes/store/note-navigation-session-store';
import { ResultsList } from '@/features/search/components/results-list';
import { useSearch } from '@/features/search/hooks/use-search';
import { setListDisplayMode, useListDisplayMode } from '@/features/search/store/list-display-mode-store';
import {
  clearSearchQueryHistory,
  removeSearchQueryFromHistory,
  saveSearchQueryToHistory,
  useSearchQueryHistory,
  useSearchQueryHistoryHydrated,
} from '@/features/search/store/search-query-history-store';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { APP_ROUTES } from '@/shared/constants/app-routes';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useMainColor } from '@/hooks/use-main-color';
import { useMainColorTextInputCaretProps } from '@/hooks/use-main-color-text-input-caret';
import { useTheme } from '@/hooks/use-theme';
import { getHeaderBarShadowStyle } from '@/shared/styles/header-bar-shadow';
import { screenHeaderBarStyles } from '@/shared/styles/screen-header-bar';
import { ScreenHeaderTitle } from '@/shared/styles/screen-header-title';
import { useTranslation } from '@/i18n/use-translation';

export function SearchScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const params = useLocalSearchParams<{ focusedNoteId?: string | string[]; focusTick?: string | string[]; q?: string | string[] }>();
  const focusedFromParams = Array.isArray(params.focusedNoteId) ? params.focusedNoteId[0] : params.focusedNoteId;
  const focusTick = Array.isArray(params.focusTick) ? params.focusTick[0] : params.focusTick;
  const queryFromParams = Array.isArray(params.q) ? params.q[0] : params.q;
  const notes = useSearchNotes();
  const { query, setQuery, filteredNotes, hasQuery, warnings } = useSearch(notes);
  const insets = useSafeAreaInsets();
  const isDark = useColorScheme() === 'dark';
  const theme = useTheme();
  const mainColor = useMainColor();
  const textInputCaretProps = useMainColorTextInputCaretProps();
  const inactiveFilledButtonBg =
    theme.background === Colors.dark.background
      ? UIColors.state.inactiveFilledCapsuleBackgroundDark
      : theme.backgroundSelected;
  const inactiveFilledButtonLabelColor =
    theme.background === Colors.dark.background ? UIColors.state.inactiveFilledCapsuleLabelDark : theme.textSecondary;
  const listDisplayMode = useListDisplayMode();
  const recentQueries = useSearchQueryHistory();
  const historyHydrated = useSearchQueryHistoryHydrated();
  const [focusedNoteId, setFocusedNoteId] = useState<string | null>(null);
  const normalizedQuery = query.trim().replace(/\s+/g, ' ');
  const normalizedQueryKey = normalizedQuery.toLowerCase();
  const hasMatchingSavedQuery = recentQueries.some(
    (entry) => entry.trim().replace(/\s+/g, ' ').toLowerCase() === normalizedQueryKey
  );
  const canSaveCurrentQuery = normalizedQuery.length > 0 && !hasMatchingSavedQuery;
  const canClearHistory = recentQueries.length > 0;
  const matchingCount = filteredNotes.length;
  const showSearchHelpCapsule = query.length === 0;
  const showClearQuery = query.trim().length > 0;
  const hasTrailingSearchAction = showClearQuery || showSearchHelpCapsule;
  const searchTrailingIconGap = 12;
  const searchInputPaddingRight =
    historyHydrated && hasTrailingSearchAction
      ? Spacing.two + 22 + searchTrailingIconGap + 22 + Spacing.two
      : historyHydrated
        ? Spacing.two + 22 + Spacing.two
        : hasTrailingSearchAction
          ? 38
          : Spacing.two;
  const saveQueryButtonRight = Spacing.two;
  const trailingSearchActionRight =
    historyHydrated && hasTrailingSearchAction
      ? Spacing.two + 22 + searchTrailingIconGap
      : Spacing.two;
  const shouldShowInspirationSpark = hasQuery && matchingCount > 0;
  const headerMatchDisplayCount = shouldShowInspirationSpark ? matchingCount : 0;
  const headerBadgeUsesCapsule =
    shouldShowInspirationSpark && String(matchingCount).length >= 3;

  useEffect(() => {
    if (queryFromParams === undefined) {
      return;
    }
    setQuery(queryFromParams);
  }, [queryFromParams, setQuery]);

  useEffect(() => {
    if (focusedFromParams === undefined) {
      return;
    }
    setFocusedNoteId(focusedFromParams || null);
  }, [focusTick, focusedFromParams]);

  return (
    <ScreenScrollLayout
      contentContainerStyle={styles.scrollContent}
      keyboardShouldPersistTaps="handled"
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
            <ScreenHeaderTitle style={screenHeaderBarStyles.titleOverlay}>
              {t('search.title')}
            </ScreenHeaderTitle>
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
          </View>
        </View>
      }>
      <ThemedView style={styles.container}>
        <DismissKeyboardPressable
          style={styles.content}
          onPress={() => {
            setFocusedNoteId(null);
          }}>
          <ThemedText type="smallBold">{t('search.lookForInspiration')}</ThemedText>
          <View style={styles.searchInputWrapper}>
              <TextInput
                value={query}
                onChangeText={setQuery}
                autoCapitalize="none"
                placeholder={t('search.placeholder')}
                placeholderTextColor={Colors.light.textSecondary}
                {...textInputCaretProps}
                style={[
                  styles.searchInput,
                  {
                    backgroundColor: mainColor.mainColorSurface,
                    color: UIColors.neutral.black,
                    borderColor: mainColor.mainColor,
                    paddingRight: searchInputPaddingRight,
                  },
                ]}
              />
              {historyHydrated ? (
                <Pressable
                  onPress={() => saveSearchQueryToHistory(normalizedQuery)}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel={t('search.saveCurrentQuery')}
                  disabled={!canSaveCurrentQuery}
                  style={({ pressed }) => [
                    styles.saveQueryCapsule,
                    {
                      right: saveQueryButtonRight,
                      backgroundColor:
                        pressed && canSaveCurrentQuery
                          ? mainColor.mainColorPressed
                          : mainColor.mainColor,
                    },
                  ]}>
                  {({ pressed }) => (
                    <Ionicons
                      name="bookmark"
                      size={14}
                      color={
                        !canSaveCurrentQuery
                          ? mainColor.mainColorSubdued
                          : UIColors.neutral.white
                      }
                      accessibilityElementsHidden
                      importantForAccessibility="no-hide-descendants"
                    />
                  )}
                </Pressable>
              ) : null}
              {showClearQuery ? (
                <Pressable
                  onPress={() => setQuery('')}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel={t('search.clearSearch')}
                  style={({ pressed }) => [
                    styles.clearSearchButton,
                    {
                      right: trailingSearchActionRight,
                      backgroundColor: pressed ? mainColor.mainColorPressed : mainColor.mainColor,
                    },
                  ]}>
                  <ThemedText style={styles.clearSearchButtonText}>×</ThemedText>
                </Pressable>
              ) : null}
              {showSearchHelpCapsule ? (
                <Pressable
                  onPress={() =>
                    router.push({
                      pathname: '/help',
                      params: { section: 'search', showBack: '1', returnTo: APP_ROUTES.search },
                    })
                  }
                  hitSlop={10}
                  accessibilityRole="button"
                  accessibilityLabel={t('search.openHelp')}
                  style={({ pressed }) => [
                    styles.searchHelpCapsule,
                    {
                      right: trailingSearchActionRight,
                      backgroundColor: pressed ? mainColor.mainColorPressed : mainColor.mainColor,
                    },
                  ]}>
                  <Ionicons
                    name="help"
                    size={16}
                    color={UIColors.neutral.white}
                    accessibilityElementsHidden
                    importantForAccessibility="no-hide-descendants"
                  />
                </Pressable>
              ) : null}
            </View>
          {warnings.length > 0 ? (
            <View style={styles.searchWarning}>
              <ThemedText type="small" style={styles.searchWarningText}>
                {warnings[0]}
              </ThemedText>
            </View>
          ) : null}
          {historyHydrated && recentQueries.length > 0 ? (
            <View style={[styles.recentQueriesSection, warnings.length > 0 ? styles.recentQueriesAfterWarning : null]}>
              <View style={styles.recentQueriesHeader}>
                <ThemedText type="smallBold">{t('search.recentQueries')}</ThemedText>
                <Pressable
                  onPress={clearSearchQueryHistory}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel={t('search.clearQueryHistory')}
                  disabled={!canClearHistory}
                  style={({ pressed }) => [
                    styles.clearAllHistoryButton,
                    {
                      backgroundColor: !canClearHistory
                        ? inactiveFilledButtonBg
                        : pressed
                          ? mainColor.mainColorPressed
                          : mainColor.mainColor,
                      opacity: !canClearHistory ? 0.55 : 1,
                    },
                    pressed && canClearHistory ? styles.clearRecentQueriesPressed : null,
                  ]}>
                  <ThemedText
                    type="small"
                    style={[
                      styles.historyButtonText,
                      { color: !canClearHistory ? inactiveFilledButtonLabelColor : UIColors.neutral.white },
                    ]}>
                    {t('search.clearAll')}
                  </ThemedText>
                </Pressable>
              </View>
              <View style={styles.recentQueriesList}>
                {recentQueries.map((entry) => (
                  <Pressable
                    key={entry}
                    onPress={() => setQuery(entry)}
                    style={({ pressed }) => [
                      styles.recentQueryChip,
                      {
                        borderColor: mainColor.mainColor,
                        backgroundColor: mainColor.mainColorSurface,
                      },
                      pressed ? styles.recentQueryChipPressed : null,
                    ]}>
                    <View style={styles.recentQueryChipContent}>
                      <ThemedText type="small" style={styles.recentQueryChipText}>
                        {entry}
                      </ThemedText>
                      <Pressable
                        onPress={(event) => {
                          event.stopPropagation();
                          removeSearchQueryFromHistory(entry);
                        }}
                        hitSlop={8}
                        accessibilityRole="button"
                        accessibilityLabel={t('search.removeSavedQuery', { query: entry })}
                        style={({ pressed }) => [
                          styles.removeRecentQueryButton,
                          { backgroundColor: mainColor.mainColor },
                          pressed ? styles.removeRecentQueryButtonPressed : null,
                        ]}>
                        <ThemedText style={styles.removeRecentQueryButtonText}>×</ThemedText>
                      </Pressable>
                    </View>
                  </Pressable>
                ))}
              </View>
            </View>
          ) : null}

          <ThemedText type="smallBold" style={styles.resultsListHeading}>
            {hasQuery ? t('search.matchingNotes') : t('home.recentNotes')}
          </ThemedText>
          <ResultsList
            notes={filteredNotes}
            variant={hasQuery ? 'matching' : 'recent'}
            displayMode={listDisplayMode}
            paginationResetKey={hasQuery ? `q:${query}` : 'recent'}
            focusedNoteId={focusedNoteId}
            onPressNote={(note) => {
              const sessionId = createNoteNavigationSession({
                source: 'search',
                ids: filteredNotes.map((entry) => entry.id),
                originId: note.id,
                query,
              });
              router.push({
                pathname: `/${APP_ROUTES.note}/${note.id}`,
                params: {
                  sessionId,
                  from: APP_ROUTES.search,
                  focusedNoteId: note.id,
                  originId: note.id,
                  q: query,
                },
              });
            }}
          />
        </DismissKeyboardPressable>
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
  inspirationHeaderIndicator: {
    position: 'absolute',
    right: 0,
    height: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingTop: 1,
  },
  sparklesIconLift: {
    marginTop: -2,
  },
  headerMatchCountBadge: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -1,
  },
  headerMatchCountCircle: {
    width: 18,
    height: 18,
    borderRadius: 9,
  },
  headerMatchCountCapsule: {
    minHeight: 18,
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 999,
  },
  headerMatchCountBadgeActive: {
    backgroundColor: UIColors.neutral.white,
  },
  headerMatchCountText: {
    fontWeight: 700,
    fontSize: 10,
    lineHeight: 10,
    marginTop: 2,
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
    gap: Spacing.two,
    alignSelf: 'center',
    paddingHorizontal: Spacing.three,
    marginTop: Spacing.one + 5,
  },
  searchInput: {
    minHeight: 40,
    borderRadius: 12,
    borderWidth: 2,
    paddingHorizontal: Spacing.two,
    paddingVertical: 6,
    fontSize: 15,
  },
  searchInputWrapper: {
    position: 'relative',
    justifyContent: 'center',
  },
  searchWarning: {
    borderRadius: 12,
    backgroundColor: UIColors.feedback.error,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
  },
  searchWarningText: {
    color: UIColors.neutral.white,
  },
  saveQueryCapsule: {
    position: 'absolute',
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearSearchButton: {
    position: 'absolute',
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearSearchButtonText: {
    color: UIColors.neutral.white,
    fontSize: 16,
    lineHeight: 16,
    fontWeight: 700,
    textAlign: 'center',
  },
  searchHelpCapsule: {
    position: 'absolute',
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recentQueriesSection: {
    gap: Spacing.two,
  },
  recentQueriesAfterWarning: {
    marginTop: Spacing.two,
  },
  recentQueriesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.one,
  },
  recentQueriesList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.one,
  },
  recentQueryChip: {
    borderRadius: 999,
    borderWidth: 1,
    paddingVertical: 3,
    paddingHorizontal: Spacing.one + 1,
  },
  recentQueryChipContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  recentQueryChipPressed: {
    opacity: 0.75,
  },
  recentQueryChipText: {
    color: UIColors.neutral.black,
  },
  removeRecentQueryButton: {
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeRecentQueryButtonPressed: {
    opacity: 0.8,
  },
  removeRecentQueryButtonText: {
    color: UIColors.neutral.white,
    fontSize: 14,
    lineHeight: 14,
    fontWeight: 700,
    textAlign: 'center',
  },
  clearAllHistoryButton: {
    borderRadius: 999,
    paddingVertical: 3,
    paddingHorizontal: Spacing.one + 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  historyButtonText: {
    color: UIColors.neutral.white,
  },
  clearRecentQueriesPressed: {
    opacity: 0.8,
  },
  resultsListHeading: {
    marginTop: Spacing.two,
  },
});
