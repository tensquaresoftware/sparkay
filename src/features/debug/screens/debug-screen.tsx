import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors, Spacing, UIColors } from '@/constants/theme';
import { listNotes } from '@/data/db/notes-db';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useTheme } from '@/hooks/use-theme';
import { APP_ROUTES } from '@/shared/constants/app-routes';
import { getHeaderBarShadowStyle } from '@/shared/styles/header-bar-shadow';

export function DebugScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const isDark = useColorScheme() === 'dark';
  const [isOpeningDirectNote, setIsOpeningDirectNote] = useState(false);
  const neutralCardBorderColor =
    theme.background === Colors.dark.background ? UIColors.input.borderDark : UIColors.input.borderLight;
  const neutralTitleBarColor =
    theme.background === Colors.dark.background ? UIColors.noteCards.recent.dark.band : UIColors.noteCards.recent.light.band;

  async function handleOpenDirectNote() {
    setIsOpeningDirectNote(true);
    try {
      const notes = await listNotes(1);
      const note = notes[0];
      if (!note) {
        Alert.alert('No note available', 'Create at least one note before using this debug action.');
        return;
      }
      // Intentionally open detail without navigation context to test fallback behavior.
      router.push(`/${APP_ROUTES.note}/${note.id}`);
    } catch (error) {
      Alert.alert(
        'Debug action failed',
        error instanceof Error ? error.message : 'Unable to open a direct note.'
      );
    } finally {
      setIsOpeningDirectNote(false);
    }
  }

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} stickyHeaderIndices={[0]}>
      <View
        style={[
          styles.headerBar,
          { paddingTop: insets.top + Spacing.half },
          getHeaderBarShadowStyle(isDark, {
            borderBottomColor: UIColors.danger.softPressed,
            shadowColor: UIColors.danger.soft,
          }),
        ]}>
        <ThemedText style={styles.headerTitle}>Debug</ThemedText>
      </View>
      <ThemedView style={styles.container}>
        <View style={styles.content}>
          <ThemedView
            type="backgroundElement"
            style={[
              styles.sectionCard,
              {
                borderColor: neutralCardBorderColor,
              },
            ]}>
            <View style={[styles.sectionTitleBar, { backgroundColor: neutralTitleBarColor }]}>
              <ThemedText type="smallBold" style={styles.sectionTitleText}>
                NAVIGATION TESTS
              </ThemedText>
            </View>
            <View style={styles.sectionBody}>
              <ThemedText type="small" themeColor="textSecondary">
                Use temporary actions to validate edge-case navigation behavior.
              </ThemedText>
              <Pressable
                disabled={isOpeningDirectNote}
                onPress={() => void handleOpenDirectNote()}
                style={({ pressed }) => [
                  styles.primaryAction,
                  {
                    backgroundColor: isOpeningDirectNote
                      ? theme.backgroundSelected
                      : pressed
                        ? UIColors.danger.softPressed
                        : UIColors.danger.soft,
                    opacity: isOpeningDirectNote ? 0.6 : 1,
                  },
                ]}>
                <ThemedText style={styles.primaryActionText}>
                  {isOpeningDirectNote ? 'Opening…' : 'Open Direct Note'}
                </ThemedText>
              </Pressable>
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
    paddingBottom: Spacing.three,
  },
  container: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'stretch',
  },
  headerBar: {
    backgroundColor: UIColors.danger.soft,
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
    gap: Spacing.two,
    alignSelf: 'center',
    paddingHorizontal: Spacing.three,
    marginTop: Spacing.three,
  },
  sectionCard: {
    borderRadius: 14,
    borderWidth: 1,
    overflow: 'hidden',
  },
  sectionTitleBar: {
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
    marginBottom: Spacing.one,
  },
  sectionTitleText: {
    color: UIColors.neutral.white,
  },
  sectionBody: {
    paddingHorizontal: Spacing.two,
    paddingBottom: Spacing.two,
    gap: Spacing.two,
  },
  primaryAction: {
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.two,
  },
  primaryActionText: {
    color: UIColors.neutral.white,
    fontWeight: 700,
    textAlign: 'center',
  },
});
