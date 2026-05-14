import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing, UIColors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { getHeaderBarShadowStyle } from '@/shared/styles/header-bar-shadow';

export function SystemSettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const isDark = useColorScheme() === 'dark';

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} stickyHeaderIndices={[0]}>
      <View
        style={[styles.headerBar, { paddingTop: insets.top + Spacing.half }, getHeaderBarShadowStyle(isDark)]}>
        <View style={styles.headerRow}>
          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="Back to System"
            hitSlop={12}
            style={({ pressed }) => [styles.headerBack, pressed ? styles.headerBackPressed : null]}>
            <Ionicons name="chevron-back" size={22} color={UIColors.neutral.white} />
            <ThemedText style={styles.headerBackLabel}>System</ThemedText>
          </Pressable>
          <ThemedText style={styles.headerTitle} pointerEvents="none">
            Settings
          </ThemedText>
        </View>
      </View>
      <ThemedView style={styles.container}>
        <View style={styles.content}>
          <ThemedText type="small" themeColor="textSecondary" style={styles.intro}>
            Preferences will appear here.
          </ThemedText>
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
    paddingBottom: Spacing.three,
  },
  container: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'stretch',
  },
  headerBar: {
    backgroundColor: UIColors.brand.primary,
    paddingBottom: Spacing.one + 7,
    paddingHorizontal: Spacing.three,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 28,
  },
  headerBack: {
    position: 'absolute',
    left: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingVertical: Spacing.half,
    paddingRight: Spacing.one,
  },
  headerBackPressed: {
    opacity: 0.85,
  },
  headerBackLabel: {
    color: UIColors.neutral.white,
    fontSize: 16,
    fontWeight: '600',
  },
  headerTitle: {
    position: 'absolute',
    left: 0,
    right: 0,
    color: UIColors.neutral.white,
    textAlign: 'center',
    fontSize: 18,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    fontWeight: '700',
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
  intro: {
    textAlign: 'center',
  },
});
