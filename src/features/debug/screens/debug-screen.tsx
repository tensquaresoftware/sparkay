import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing, UIColors } from '@/constants/theme';
import { listNotes } from '@/data/db/notes-db';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useMainColor } from '@/hooks/use-main-color';
import { useTheme } from '@/hooks/use-theme';
import { APP_ROUTES } from '@/shared/constants/app-routes';
import { SystemChevronDisc } from '@/features/tools/components/system-chevron-disc';
import { getHeaderBarShadowStyle } from '@/shared/styles/header-bar-shadow';
import { useTranslation } from '@/i18n/use-translation';

export type DebugScreenProps = {
  /** When true, show back affordance to the System hub (nested under `/tools`). */
  nestedInSystemHub?: boolean;
};

export function DebugScreen({ nestedInSystemHub = false }: DebugScreenProps) {
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const mainColor = useMainColor();
  const isDark = useColorScheme() === 'dark';
  const [isOpeningDirectNote, setIsOpeningDirectNote] = useState(false);

  async function handleOpenDirectNote() {
    setIsOpeningDirectNote(true);
    try {
      const notes = await listNotes(1);
      const note = notes[0];
      if (!note) {
        Alert.alert(t('system.debug.noNoteTitle'), t('system.debug.noNoteMessage'));
        return;
      }
      // Intentionally open detail without navigation context to test fallback behavior.
      router.push(`/${APP_ROUTES.note}/${note.id}`);
    } catch (error) {
      Alert.alert(
        t('system.debug.actionFailedTitle'),
        error instanceof Error ? error.message : t('system.debug.actionFailedMessage')
      );
    } finally {
      setIsOpeningDirectNote(false);
    }
  }

  function handlePreviewExportErrorBubble() {
    router.push({
      pathname: '/tools/database',
      params: { simulateExportError: String(Date.now()) },
    });
  }

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} stickyHeaderIndices={[0]}>
      <View
        style={[
          styles.headerBar,
          { paddingTop: insets.top + Spacing.half },
          getHeaderBarShadowStyle(isDark, {
            borderBottomColor: UIColors.feedback.errorPressed,
            shadowColor: UIColors.feedback.error,
          }),
        ]}>
        {nestedInSystemHub ? (
          <View style={styles.headerRow}>
            <Pressable
              onPress={() => router.back()}
              hitSlop={12}
              accessibilityRole="button"
              accessibilityLabel={t('common.back')}
              style={({ pressed }) => [styles.headerBack, pressed ? styles.headerBackPressed : null]}>
              <SystemChevronDisc
                direction="back"
                mainColor={mainColor.mainColor}
                appearance="subPage"
                symbolColor={UIColors.feedback.error}
              />
              <ThemedText style={styles.headerBackLabel}>{t('common.back')}</ThemedText>
            </Pressable>
            <ThemedText style={[styles.headerTitle, styles.headerTitleOverlay]} pointerEvents="none">
              {t('system.debug.title')}
            </ThemedText>
          </View>
        ) : (
          <ThemedText style={styles.headerTitle}>{t('system.debug.title')}</ThemedText>
        )}
      </View>
      <ThemedView style={styles.container}>
        <View style={styles.content}>
          <View style={styles.sectionBody}>
            <Pressable
              disabled={isOpeningDirectNote}
              onPress={() => void handleOpenDirectNote()}
              style={({ pressed }) => [
                styles.primaryAction,
                {
                  backgroundColor: isOpeningDirectNote
                    ? theme.backgroundSelected
                    : pressed
                      ? UIColors.feedback.errorPressed
                      : UIColors.feedback.error,
                  opacity: isOpeningDirectNote ? 0.6 : 1,
                },
              ]}>
              <ThemedText style={styles.primaryActionText}>
                {isOpeningDirectNote ? t('system.debug.opening') : t('system.debug.openDirectNote')}
              </ThemedText>
            </Pressable>
            <Pressable
              onPress={handlePreviewExportErrorBubble}
              style={({ pressed }) => [
                styles.primaryAction,
                {
                  backgroundColor: pressed ? UIColors.feedback.errorPressed : UIColors.feedback.error,
                },
              ]}>
              <ThemedText style={styles.primaryActionText}>{t('system.debug.previewExportError')}</ThemedText>
            </Pressable>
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
    paddingBottom: Spacing.three,
  },
  container: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'stretch',
  },
  headerBar: {
    backgroundColor: UIColors.feedback.error,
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
    gap: Spacing.one,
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
    color: UIColors.neutral.white,
    textAlign: 'center',
    fontSize: 18,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    fontWeight: 700,
    marginTop: -1,
  },
  headerTitleOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
  },
  content: {
    width: '100%',
    maxWidth: 480,
    gap: Spacing.two,
    alignSelf: 'center',
    paddingHorizontal: Spacing.three,
    marginTop: Spacing.three,
  },
  sectionBody: {
    gap: Spacing.three,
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
