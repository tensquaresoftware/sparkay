import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import { ThemedText } from '@/components/themed-text';
import { Colors, Spacing, UIColors } from '@/constants/theme';
import { saveSearchQueryToHistory } from '@/features/search/store/search-query-history-store';
import { useMainColor } from '@/hooks/use-main-color';
import { useMainColorTextInputCaretProps } from '@/hooks/use-main-color-text-input-caret';
import { APP_ROUTES } from '@/shared/constants/app-routes';
import { useTranslation } from '@/i18n/use-translation';

type SearchQueryInputProps = {
  query: string;
  setQuery: (next: string) => void;
  historyHydrated: boolean;
  canSaveCurrentQuery: boolean;
  normalizedQuery: string;
};

function searchInputPaddingRight(historyHydrated: boolean, hasTrailingSearchAction: boolean) {
  const searchTrailingIconGap = 12;
  if (historyHydrated && hasTrailingSearchAction) {
    return Spacing.two + 22 + searchTrailingIconGap + 22 + Spacing.two;
  }
  if (historyHydrated) {
    return Spacing.two + 22 + Spacing.two;
  }
  if (hasTrailingSearchAction) {
    return 38;
  }
  return Spacing.two;
}

function trailingSearchActionRight(historyHydrated: boolean, hasTrailingSearchAction: boolean) {
  const searchTrailingIconGap = 12;
  if (historyHydrated && hasTrailingSearchAction) {
    return Spacing.two + 22 + searchTrailingIconGap;
  }
  return Spacing.two;
}

function SearchQuerySaveButton({
  canSaveCurrentQuery,
  normalizedQuery,
}: {
  canSaveCurrentQuery: boolean;
  normalizedQuery: string;
}) {
  const { t } = useTranslation();
  const mainColor = useMainColor();
  return (
    <Pressable
      onPress={() => saveSearchQueryToHistory(normalizedQuery)}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={t('search.saveCurrentQuery')}
      disabled={!canSaveCurrentQuery}
      style={({ pressed }) => [
        styles.saveQueryCapsule,
        {
          right: Spacing.two,
          backgroundColor: pressed && canSaveCurrentQuery ? mainColor.mainColorPressed : mainColor.mainColor,
        },
      ]}>
      <Ionicons
        name="bookmark"
        size={14}
        color={!canSaveCurrentQuery ? mainColor.mainColorSubdued : UIColors.neutral.white}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      />
    </Pressable>
  );
}

function SearchQueryClearButton({
  trailingRight,
  setQuery,
}: {
  trailingRight: number;
  setQuery: (next: string) => void;
}) {
  const { t } = useTranslation();
  const mainColor = useMainColor();
  return (
    <Pressable
      onPress={() => setQuery('')}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={t('search.clearSearch')}
      style={({ pressed }) => [
        styles.clearSearchButton,
        {
          right: trailingRight,
          backgroundColor: pressed ? mainColor.mainColorPressed : mainColor.mainColor,
        },
      ]}>
      <ThemedText style={styles.clearSearchButtonText}>×</ThemedText>
    </Pressable>
  );
}

function SearchQueryHelpButton({ trailingRight }: { trailingRight: number }) {
  const { t } = useTranslation();
  const router = useRouter();
  const mainColor = useMainColor();
  return (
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
          right: trailingRight,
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
  );
}

function SearchQueryTrailingAction({
  showClearQuery,
  trailingRight,
  setQuery,
}: {
  showClearQuery: boolean;
  trailingRight: number;
  setQuery: (next: string) => void;
}) {
  if (showClearQuery) {
    return <SearchQueryClearButton trailingRight={trailingRight} setQuery={setQuery} />;
  }
  return <SearchQueryHelpButton trailingRight={trailingRight} />;
}

export function SearchQueryInput(props: SearchQueryInputProps) {
  const { t } = useTranslation();
  const mainColor = useMainColor();
  const textInputCaretProps = useMainColorTextInputCaretProps();
  const showSearchHelpCapsule = props.query.length === 0;
  const showClearQuery = props.query.trim().length > 0;
  const hasTrailingSearchAction = showClearQuery || showSearchHelpCapsule;

  return (
    <View style={styles.searchInputWrapper}>
      <TextInput
        value={props.query}
        onChangeText={props.setQuery}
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
            paddingRight: searchInputPaddingRight(props.historyHydrated, hasTrailingSearchAction),
          },
        ]}
      />
      {props.historyHydrated ? (
        <SearchQuerySaveButton
          canSaveCurrentQuery={props.canSaveCurrentQuery}
          normalizedQuery={props.normalizedQuery}
        />
      ) : null}
      {hasTrailingSearchAction ? (
        <SearchQueryTrailingAction
          showClearQuery={showClearQuery}
          trailingRight={trailingSearchActionRight(props.historyHydrated, hasTrailingSearchAction)}
          setQuery={props.setQuery}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  searchInput: {
    minHeight: 40,
    borderRadius: 12,
    borderWidth: 2,
    paddingHorizontal: Spacing.two,
    paddingVertical: 6,
    fontSize: 15,
  },
  searchInputWrapper: { position: 'relative', justifyContent: 'center' },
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
});
