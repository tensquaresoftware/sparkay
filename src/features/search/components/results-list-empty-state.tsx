import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing, UIColors } from '@/constants/theme';
import { useMainColor } from '@/hooks/use-main-color';
import { APP_ROUTES } from '@/shared/constants/app-routes';
import { useTranslation } from '@/i18n/use-translation';

function SearchEmptyHelpButton() {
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
        styles.emptyTipHelpButton,
        { backgroundColor: pressed ? mainColor.mainColorPressed : mainColor.mainColor },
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

export function ResultsListEmptyState({ variant }: { variant: 'matching' | 'recent' }) {
  const { t } = useTranslation();
  if (variant === 'recent') {
    return (
      <ThemedView type="backgroundElement" style={styles.emptyCard}>
        <ThemedText type="smallBold">{t('search.list.emptyRecentTitle')}</ThemedText>
        <ThemedText type="small">{t('search.list.emptyRecentBody')}</ThemedText>
      </ThemedView>
    );
  }
  return (
    <ThemedView type="backgroundElement" style={styles.emptyCard}>
      <ThemedText type="smallBold">{t('search.empty.title')}</ThemedText>
      <ThemedText type="small">{t('search.empty.tryThese')}</ThemedText>
      <ThemedText type="small">{t('search.empty.tipRemoveRequired')}</ThemedText>
      <ThemedText type="small">{t('search.empty.tipRemoveExcluded')}</ThemedText>
      <ThemedText type="small">{t('search.empty.tipBroader')}</ThemedText>
      <ThemedText type="small">{t('search.empty.tipRelaxFilter')}</ThemedText>
      <ThemedText type="small">{t('search.empty.tipRemoveRequiredFilter')}</ThemedText>
      <ThemedText type="small">{t('search.empty.tipSingleKeyword')}</ThemedText>
      <ThemedText type="small">{t('search.empty.tipKeywordFragment')}</ThemedText>
      <View style={styles.emptyTipHelpRow}>
        <ThemedText type="small" style={styles.emptyTipHelpText}>
          {t('search.empty.tipSearchHelp')}
        </ThemedText>
        <SearchEmptyHelpButton />
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  emptyCard: { borderRadius: 12, padding: Spacing.two, gap: 4 },
  emptyTipHelpRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.one },
  emptyTipHelpText: { flex: 1, flexShrink: 1 },
  emptyTipHelpButton: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
