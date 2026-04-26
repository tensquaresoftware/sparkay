import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { APP_ROUTES } from '@/shared/constants/app-routes';
import { useRecentNotes } from '@/features/home/store/recent-notes-store';
import { ResultsList } from '@/features/search/components/results-list';

export function HomeScreen() {
  const theme = useTheme();
  const router = useRouter();
  const recentNotes = useRecentNotes();
  const insets = useSafeAreaInsets();

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
      <ThemedView style={styles.container}>
        <View style={[styles.headerBar, { paddingTop: insets.top + Spacing.half }]}>
          <ThemedText style={styles.headerTitle}>Sparkae</ThemedText>
        </View>
        <View style={styles.content}>
          <View style={styles.header}>
            <ThemedText type="small" themeColor="textSecondary" style={styles.slogan}>
              Rediscover your creative spark !
            </ThemedText>
          </View>

          <View style={styles.actions}>
            <Pressable
              onPress={() => router.push(`/${APP_ROUTES.capture}`)}
              style={({ pressed }) => [
                styles.primaryCta,
                { backgroundColor: pressed ? '#E55C00' : '#FF6600' },
              ]}>
              <ThemedText style={[styles.primaryCtaText, { color: '#FFFFFF' }]}>
                Capture Note
              </ThemedText>
            </Pressable>

            <Pressable
              onPress={() => router.push(`/${APP_ROUTES.search}`)}
              style={({ pressed }) => [
                styles.secondaryCta,
                {
                  backgroundColor: pressed ? theme.backgroundSelected : theme.text,
                  borderColor: pressed ? theme.backgroundSelected : theme.text,
                },
              ]}>
              <ThemedText type="default" style={{ color: theme.background }}>
                Search My Notes
              </ThemedText>
            </Pressable>
          </View>

          <View style={styles.recentSection}>
            <ThemedText type="default" style={styles.sectionTitle}>
              Recent Notes
            </ThemedText>
            <ResultsList notes={recentNotes} variant="recent" />
          </View>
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
    backgroundColor: '#FF6600',
    paddingBottom: Spacing.one,
    paddingHorizontal: Spacing.three,
  },
  headerTitle: {
    color: '#FFFFFF',
    textAlign: 'center',
    fontSize: 18,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    fontWeight: 700,
    marginTop: -5,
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
    marginBottom: 10,
  },
  slogan: {
    textAlign: 'center',
    fontStyle: 'italic',
  },
  actions: {
    gap: Spacing.two,
  },
  primaryCta: {
    minHeight: 50,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.three,
  },
  primaryCtaText: {
    fontWeight: 700,
  },
  secondaryCta: {
    minHeight: 50,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.three,
  },
  recentSection: {
    gap: Spacing.two,
  },
  sectionTitle: {
    fontWeight: 700,
  },
});
