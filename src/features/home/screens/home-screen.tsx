import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { APP_ROUTES } from '@/shared/constants/app-routes';
import { useRecentNotes } from '@/features/home/store/recent-notes-store';

export function HomeScreen() {
  const theme = useTheme();
  const router = useRouter();
  const recentNotes = useRecentNotes();

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
      <ThemedView style={styles.container}>
        <View style={styles.content}>
          <View style={styles.header}>
            <ThemedText type="subtitle">Balance Hub</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              Capture a note quickly or find one in seconds.
            </ThemedText>
          </View>

          <View style={styles.actions}>
            <Pressable
              onPress={() => router.push(`/${APP_ROUTES.capture}`)}
              style={({ pressed }) => [
                styles.primaryCta,
                { backgroundColor: pressed ? theme.backgroundSelected : theme.text },
              ]}>
              <ThemedText style={[styles.primaryCtaText, { color: theme.background }]}>
                Capture Note
              </ThemedText>
            </Pressable>

            <Pressable
              onPress={() => router.push(`/${APP_ROUTES.search}`)}
              style={({ pressed }) => [
                styles.secondaryCta,
                {
                  backgroundColor: pressed ? theme.backgroundSelected : theme.backgroundElement,
                  borderColor: theme.backgroundSelected,
                },
              ]}>
              <ThemedText type="default">Search My Notes</ThemedText>
            </Pressable>
          </View>

          <ThemedView type="backgroundElement" style={styles.recentCard}>
            <ThemedText type="default" style={styles.sectionTitle}>
              Recent Notes
            </ThemedText>
            <View style={styles.recentList}>
              {recentNotes.length === 0 ? (
                <ThemedText type="small" themeColor="textSecondary">
                  No notes captured yet.
                </ThemedText>
              ) : (
                recentNotes.map((note) => (
                  <View key={note.id} style={styles.recentItem}>
                    <ThemedText type="smallBold">{note.title}</ThemedText>
                    <ThemedText type="small" themeColor="textSecondary">
                      {note.context}
                    </ThemedText>
                  </View>
                ))
              )}
            </View>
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
    alignItems: 'center',
    padding: Spacing.three,
  },
  content: {
    width: '100%',
    maxWidth: 480,
    gap: Spacing.three,
  },
  header: {
    gap: Spacing.two,
    marginTop: Spacing.two,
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
  recentCard: {
    borderRadius: 16,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  sectionTitle: {
    fontWeight: 700,
  },
  recentList: {
    gap: Spacing.two,
  },
  recentItem: {
    gap: 2,
  },
});
