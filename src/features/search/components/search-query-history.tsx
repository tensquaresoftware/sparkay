import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Colors, Spacing, UIColors } from '@/constants/theme';
import {
  clearSearchQueryHistory,
  removeSearchQueryFromHistory,
} from '@/features/search/store/search-query-history-store';
import { useMainColor } from '@/hooks/use-main-color';
import { useTheme } from '@/hooks/use-theme';
import { useTranslation } from '@/i18n/use-translation';

type SearchQueryHistoryProps = {
  recentQueries: string[];
  setQuery: (next: string) => void;
  afterWarning: boolean;
};

function SearchQueryHistoryClearButton({ canClearHistory }: { canClearHistory: boolean }) {
  const { t } = useTranslation();
  const theme = useTheme();
  const mainColor = useMainColor();
  const isDark = theme.background === Colors.dark.background;
  const inactiveFilledButtonBg = isDark
    ? UIColors.state.inactiveFilledCapsuleBackgroundDark
    : theme.backgroundSelected;
  const inactiveFilledButtonLabelColor = isDark
    ? UIColors.state.inactiveFilledCapsuleLabelDark
    : theme.textSecondary;

  return (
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
  );
}

function SearchQueryChip({
  entry,
  setQuery,
}: {
  entry: string;
  setQuery: (next: string) => void;
}) {
  const { t } = useTranslation();
  const mainColor = useMainColor();
  return (
    <Pressable
      onPress={() => setQuery(entry)}
      style={({ pressed }) => [
        styles.recentQueryChip,
        { borderColor: mainColor.mainColor, backgroundColor: mainColor.mainColorSurface },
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
  );
}

export function SearchQueryHistory({ recentQueries, setQuery, afterWarning }: SearchQueryHistoryProps) {
  const { t } = useTranslation();
  if (recentQueries.length === 0) {
    return null;
  }
  return (
    <View style={[styles.recentQueriesSection, afterWarning ? styles.recentQueriesAfterWarning : null]}>
      <View style={styles.recentQueriesHeader}>
        <ThemedText type="smallBold">{t('search.recentQueries')}</ThemedText>
        <SearchQueryHistoryClearButton canClearHistory={recentQueries.length > 0} />
      </View>
      <View style={styles.recentQueriesList}>
        {recentQueries.map((entry) => (
          <SearchQueryChip key={entry} entry={entry} setQuery={setQuery} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  recentQueriesSection: { gap: Spacing.two },
  recentQueriesAfterWarning: { marginTop: Spacing.two },
  recentQueriesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.one,
  },
  recentQueriesList: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.one },
  recentQueryChip: {
    borderRadius: 999,
    borderWidth: 1,
    paddingVertical: 3,
    paddingHorizontal: Spacing.one + 1,
  },
  recentQueryChipContent: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  recentQueryChipPressed: { opacity: 0.75 },
  recentQueryChipText: { color: UIColors.neutral.black },
  removeRecentQueryButton: {
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeRecentQueryButtonPressed: { opacity: 0.8 },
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
  historyButtonText: { color: UIColors.neutral.white },
  clearRecentQueriesPressed: { opacity: 0.8 },
});
