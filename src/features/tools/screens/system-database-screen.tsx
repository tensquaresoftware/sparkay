import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { useCallback, useEffect, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Alert, AccessibilityInfo, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, Colors, Spacing, UIColors } from '@/constants/theme';
import {
  cleanNotesDatabase,
  clearAllNotes,
  getNotesDatabaseStats,
  importNotesStrictFromRows,
  listFavoriteNoteIds,
  listAllNotes,
  resetNotesDatabase,
  type NotesDatabaseStats,
} from '@/data/db/notes-db';
import { refreshRecentNotes } from '@/features/home/store/recent-notes-store';
import { clearFavoriteNotes, syncFavoriteNotesFromDb } from '@/features/notes/store/favorite-notes-store';
import { refreshSearchNotesSafely } from '@/features/search/store/search-notes-store';
import { buildNotesCsv } from '@/features/tools/services/csv-export';
import {
  buildNoteDuplicateKey,
  type CsvImportValidationResult,
  validateCsvForStrictImport,
} from '@/features/tools/services/csv-import';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useMainColor, useMainColorFeedback, useMatchingNoteCardColors } from '@/hooks/use-main-color';
import { useTheme } from '@/hooks/use-theme';
import { HeaderHelpButton } from '@/features/help/components/header-help-button';
import { DatabaseBusyGear } from '@/features/tools/components/database-busy-gear';
import { SystemChevronDisc } from '@/features/tools/components/system-chevron-disc';
import { setDatabaseBusyState } from '@/features/tools/store/database-busy-store';
import { getHeaderBarShadowStyle } from '@/shared/styles/header-bar-shadow';

type ImportStatus =
  | { type: 'idle' }
  | { type: 'success'; headline: string; detail?: string; exportReport?: ExportReport }
  | { type: 'error'; headline: string; detail?: string; details: string[] };

type ExportReport = {
  fileName: string;
  exportedAt: string;
  rows: number;
};

type StatsReport = {
  fetchedAt: number;
  stats: NotesDatabaseStats;
};

type CsvPreflightResult =
  | { ok: true; validation: Extract<CsvImportValidationResult, { ok: true }> }
  | { ok: false; errors: string[] };

function formatExportTimestamp(date: Date) {
  const year = String(date.getFullYear());
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  return `${year}-${month}-${day}-${hours}-${minutes}-${seconds}`;
}

function formatNoteCountLabel(count: number, pastTenseVerb: string) {
  const noun = count === 1 ? 'note' : 'notes';
  return `${count} ${noun} ${pastTenseVerb}.`;
}

function formatExportTimestampForDisplay(timestamp: string) {
  const parts = timestamp.split('-');
  if (parts.length !== 6) {
    return timestamp;
  }
  const [year, month, day, hours, minutes, seconds] = parts;
  return `${year}-${month}-${day} @ ${hours}:${minutes}:${seconds}`;
}

/** Danger Zone alerts: Cancel (left) + Continue (destructive, right) on iOS/Android. */
function confirmDangerAction(title: string, message: string, onContinue: () => void) {
  Alert.alert(title, message, [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Continue', style: 'destructive', onPress: onContinue },
  ]);
}

export function SystemDatabaseScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ simulateExportError?: string | string[] }>();
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const isDark = useColorScheme() === 'dark';
  const mainColor = useMainColor();
  const mainColorFeedback = useMainColorFeedback();
  const matchingCard = useMatchingNoteCardColors();
  const [isImporting, setIsImporting] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isClearingFavorites, setIsClearingFavorites] = useState(false);
  const [isResettingDatabase, setIsResettingDatabase] = useState(false);
  const [isClearingNotes, setIsClearingNotes] = useState(false);
  const [isCleaningDatabase, setIsCleaningDatabase] = useState(false);
  const [reduceMotionEnabled, setReduceMotionEnabled] = useState(false);
  const isDatabaseBusy =
    isImporting ||
    isExporting ||
    isClearingFavorites ||
    isResettingDatabase ||
    isClearingNotes ||
    isCleaningDatabase;
  const [status, setStatus] = useState<ImportStatus>({ type: 'idle' });
  const [statsReport, setStatsReport] = useState<StatsReport | null>(null);
  const pageBackground = theme.background;
  const scrollBottomPadding = BottomTabInset + insets.bottom + Spacing.three;
  const simulateExportErrorParam = Array.isArray(params.simulateExportError)
    ? params.simulateExportError[0]
    : params.simulateExportError;

  const loadDatabaseStats = useCallback(async () => {
    const stats = await getNotesDatabaseStats();
    setStatsReport({ fetchedAt: Date.now(), stats });
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadDatabaseStats();
    }, [loadDatabaseStats])
  );

  useFocusEffect(
    useCallback(() => {
      setDatabaseBusyState(isDatabaseBusy);
      return () => setDatabaseBusyState(false);
    }, [isDatabaseBusy])
  );

  useEffect(() => {
    void AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotionEnabled);
    const subscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      setReduceMotionEnabled
    );
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (!simulateExportErrorParam) {
      return;
    }
    setStatus({
      type: 'error',
      headline: 'Export failed:',
      detail: 'This is a simulated preview of the export error bubble.',
      details: [
        'No export operation was executed.',
        'Use Export CSV on the Database screen to run the real workflow.',
      ],
    });
  }, [simulateExportErrorParam]);

  async function handleImportCsv() {
    setIsImporting(true);
    setStatus({ type: 'idle' });

    try {
      const raw = await pickCsvFileContent();
      if (!raw) {
        setStatus({ type: 'idle' });
        return;
      }

      const preflight = await runCsvPreflight(raw);
      if (!preflight.ok) {
        setStatus({
          type: 'error',
          headline: 'Import canceled:',
          detail: 'CSV validation failed. No data was written.',
          details: preflight.errors,
        });
        return;
      }

      await importNotesStrictFromRows(preflight.validation.notes);
      await refreshRecentNotes();
      void refreshSearchNotesSafely();
      await syncFavoriteNotesFromDb();
      await loadDatabaseStats();
      setStatus({
        type: 'success',
        headline: 'Import completed:',
        detail: formatNoteCountLabel(preflight.validation.totalRows, 'inserted'),
      });
    } catch (error) {
      setStatus({
        type: 'error',
        headline: 'Import failed:',
        detail: 'An unexpected error occurred.',
        details: [error instanceof Error ? error.message : String(error)],
      });
    } finally {
      setIsImporting(false);
    }
  }

  async function handleExportCsv() {
    setIsExporting(true);
    setStatus({ type: 'idle' });

    try {
      const notes = await listAllNotes();
      const favoriteIds = new Set(await listFavoriteNoteIds());
      if (notes.length === 0) {
        setStatus({
          type: 'error',
          headline: 'Export canceled:',
          detail: 'No notes found in the database.',
          details: ['Add at least one note before exporting CSV.'],
        });
        return;
      }

      const csvContent = buildNotesCsv(notes, favoriteIds);
      const exportedAt = formatExportTimestamp(new Date());
      const fileName = `sparkae-notes-export-${exportedAt}.csv`;
      const targetFile = new File(Paths.cache, fileName);
      targetFile.write(csvContent);

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(targetFile.uri, {
          mimeType: 'text/csv',
          dialogTitle: 'Export Notes CSV',
          UTI: 'public.comma-separated-values-text',
        });
      }

      setStatus({
        type: 'success',
        headline: 'Export completed:',
        detail: formatNoteCountLabel(notes.length, 'exported'),
        exportReport: { fileName, rows: notes.length, exportedAt },
      });
    } catch (error) {
      setStatus({
        type: 'error',
        headline: 'Export failed:',
        detail: 'An unexpected error occurred.',
        details: [error instanceof Error ? error.message : String(error)],
      });
    } finally {
      setIsExporting(false);
    }
  }

  function handleClearNotes() {
    confirmDangerAction(
      'Clear all notes?',
      'This will delete all notes from the local database. This action cannot be undone.',
      () => {
        confirmDangerAction(
          'Final confirmation',
          'Please confirm again to delete every note from the local database now.',
          () => {
            void (async () => {
              setIsClearingNotes(true);
              try {
                await clearAllNotes();
                await refreshRecentNotes();
                void refreshSearchNotesSafely();
                await loadDatabaseStats();
                setStatus({
                  type: 'success',
                  headline: 'Notes cleared:',
                  detail: 'All notes were deleted from the database.',
                });
              } catch (error) {
                setStatus({
                  type: 'error',
                  headline: 'Clear notes failed:',
                  detail: 'The operation could not be completed.',
                  details: [error instanceof Error ? error.message : String(error)],
                });
              } finally {
                setIsClearingNotes(false);
              }
            })();
          }
        );
      }
    );
  }

  function handleCleanDatabase() {
    confirmDangerAction(
      'Clean database?',
      'This checks database integrity and removes orphaned favorite entries only. Your notes are not deleted.',
      () => {
        void (async () => {
          setIsCleaningDatabase(true);
          try {
            const result = await cleanNotesDatabase();
            if (result.orphanedFavoritesRemoved > 0) {
              await syncFavoriteNotesFromDb();
            }
            await loadDatabaseStats();
            setStatus(
              result.orphanedFavoritesRemoved > 0
                ? {
                    type: 'success',
                    headline: 'Database cleaned:',
                    detail: `${result.orphanedFavoritesRemoved} orphaned favorite ${
                      result.orphanedFavoritesRemoved === 1 ? 'entry was' : 'entries were'
                    } removed. Your notes were not modified.`,
                  }
                : {
                    type: 'success',
                    headline: 'Database clean:',
                    detail: 'No issues found. Your notes were not modified.',
                  }
            );
          } catch (error) {
            setStatus({
              type: 'error',
              headline: 'Database clean failed:',
              detail: 'Integrity check did not pass or the operation was interrupted. No changes were made.',
              details: [error instanceof Error ? error.message : String(error)],
            });
          } finally {
            setIsCleaningDatabase(false);
          }
        })();
      }
    );
  }

  function handleResetDatabase() {
    confirmDangerAction(
      'Reset entire database?',
      'This will fully reset the local database structure and delete every note. This action cannot be undone.',
      () => {
        confirmDangerAction(
          'Final confirmation',
          'Please confirm again to reset the entire database now.',
          () => {
            void (async () => {
              setIsResettingDatabase(true);
              try {
                await resetNotesDatabase();
                await refreshRecentNotes();
                void refreshSearchNotesSafely();
                await loadDatabaseStats();
                setStatus({
                  type: 'success',
                  headline: 'Database reset completed:',
                  detail: 'The local database was reset successfully.',
                });
              } catch (error) {
                setStatus({
                  type: 'error',
                  headline: 'Database reset failed:',
                  detail: 'The operation could not be completed.',
                  details: [error instanceof Error ? error.message : String(error)],
                });
              } finally {
                setIsResettingDatabase(false);
              }
            })();
          }
        );
      }
    );
  }

  function handleClearFavorites() {
    confirmDangerAction(
      'Clear all favorites?',
      'This will remove the favorite status from every note. Notes will not be deleted.',
      () => {
        void (async () => {
          setIsClearingFavorites(true);
          try {
            await clearFavoriteNotes();
            await loadDatabaseStats();
            setStatus({
              type: 'success',
              headline: 'Favorites cleared:',
              detail: 'Favorite status was removed from every note.',
            });
          } catch (error) {
            setStatus({
              type: 'error',
              headline: 'Clear favorites failed:',
              detail: 'The operation could not be completed.',
              details: [error instanceof Error ? error.message : String(error)],
            });
          } finally {
            setIsClearingFavorites(false);
          }
        })();
      }
    );
  }

  return (
    <ScrollView
      style={[styles.scroll, { backgroundColor: pageBackground }]}
      contentContainerStyle={[
        styles.scrollContent,
        { backgroundColor: pageBackground, paddingBottom: scrollBottomPadding },
      ]}
      stickyHeaderIndices={[0]}>
      <View
        style={[
          styles.headerBar,
          { paddingTop: insets.top + Spacing.half, backgroundColor: mainColor.mainColor },
          getHeaderBarShadowStyle(isDark, mainColor),
        ]}>
        <View style={styles.headerRow}>
          <Pressable
            disabled={isDatabaseBusy}
            onPress={() => router.back()}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Back"
            style={({ pressed }) => [
              styles.headerBack,
              isDatabaseBusy ? styles.headerBackDisabled : null,
              pressed && !isDatabaseBusy ? styles.headerBackPressed : null,
            ]}>
            <SystemChevronDisc direction="back" mainColor={mainColor.mainColor} appearance="subPage" />
            <ThemedText style={styles.headerBackLabel}>Back</ThemedText>
          </Pressable>
          <ThemedText style={styles.headerTitle} pointerEvents="none">
            Database
          </ThemedText>
          <View style={styles.headerHelpSlot}>
            <HeaderHelpButton section="backup" accessibilityLabel="Open Backup and transfer help" />
          </View>
        </View>
      </View>
      <ThemedView style={[styles.container, { backgroundColor: pageBackground }]}>

        <View style={styles.content}>
          {statsReport ? (
            <ThemedView
              type="backgroundElement"
              style={[
                styles.databaseStateCard,
                {
                  backgroundColor: matchingCard.background,
                  borderColor: matchingCard.band,
                },
              ]}>
              <View style={[styles.databaseStateTitleBar, { backgroundColor: matchingCard.band }]}>
                <ThemedText type="smallBold" style={styles.databaseStateTitleText}>
                  NOTES OVERVIEW
                </ThemedText>
              </View>
              <View style={styles.databaseStateBody}>
                <View style={styles.databaseStateRow}>
                  <ThemedText type="small" style={styles.databaseStateLabel}>
                    Total notes
                  </ThemedText>
                  <ThemedText type="small" style={styles.databaseStateValue}>
                    {statsReport.stats.totalNotes}
                  </ThemedText>
                </View>
                <View style={styles.databaseStateRow}>
                  <ThemedText type="small" style={styles.databaseStateLabel}>
                    Artists
                  </ThemedText>
                  <ThemedText type="small" style={styles.databaseStateValue}>
                    {statsReport.stats.distinctArtists}
                  </ThemedText>
                </View>
                <View style={styles.databaseStateRow}>
                  <ThemedText type="small" style={styles.databaseStateLabel}>
                    Albums
                  </ThemedText>
                  <ThemedText type="small" style={styles.databaseStateValue}>
                    {statsReport.stats.distinctAlbums}
                  </ThemedText>
                </View>
                <View style={styles.databaseStateRow}>
                  <ThemedText type="small" style={styles.databaseStateLabel}>
                    Tracks
                  </ThemedText>
                  <ThemedText type="small" style={styles.databaseStateValue}>
                    {statsReport.stats.distinctTitles}
                  </ThemedText>
                </View>
                <View style={styles.databaseStateRow}>
                  <ThemedText type="small" style={styles.databaseStateLabel}>
                    Genres
                  </ThemedText>
                  <ThemedText type="small" style={styles.databaseStateValue}>
                    {statsReport.stats.distinctGenres}
                  </ThemedText>
                </View>
                <View style={styles.databaseStateRow}>
                  <ThemedText type="small" style={styles.databaseStateLabel}>
                    Favorites
                  </ThemedText>
                  <ThemedText type="small" style={styles.databaseStateValue}>
                    {statsReport.stats.totalFavorites}
                  </ThemedText>
                </View>
              </View>
            </ThemedView>
          ) : null}

          {status.type === 'success' ? (
            <View
              style={[
                styles.successBanner,
                {
                  backgroundColor: mainColorFeedback.successMutedBackground,
                  borderColor: mainColorFeedback.successMutedBorder,
                },
              ]}>
              <Pressable
                disabled={isDatabaseBusy}
                onPress={() => setStatus({ type: 'idle' })}
                hitSlop={8}
                style={({ pressed }) => [
                  styles.dismissButtonAbsolute,
                  { backgroundColor: mainColorFeedback.successDismiss },
                  isDatabaseBusy ? styles.dismissDisabled : null,
                  pressed && !isDatabaseBusy ? styles.dismissPressed : null,
                ]}>
                <ThemedText type="smallBold" style={styles.dismissTextOnColor}>
                  ×
                </ThemedText>
              </Pressable>
              <View style={styles.statusCopy}>
                <ThemedText
                  type="small"
                  style={[styles.statusHeadline, { color: mainColorFeedback.successMutedText }]}>
                  {status.headline}
                </ThemedText>
                {status.detail ? (
                  <ThemedText
                    type="small"
                    style={[styles.statusDetail, { color: mainColorFeedback.successMutedText }]}>
                    {status.detail}
                  </ThemedText>
                ) : null}
              </View>
              {status.exportReport ? (
                <View style={styles.successReportBody}>
                  <View style={styles.successReportRow}>
                    <ThemedText
                      type="small"
                      style={[styles.successReportLabel, { color: mainColorFeedback.successMutedText }]}>
                      File
                    </ThemedText>
                    <ThemedText
                      type="small"
                      style={[styles.successReportValue, { color: mainColorFeedback.successMutedText }]}>
                      {status.exportReport.fileName}
                    </ThemedText>
                  </View>
                  <View style={styles.successReportRow}>
                    <ThemedText
                      type="small"
                      style={[styles.successReportLabel, { color: mainColorFeedback.successMutedText }]}>
                      Notes
                    </ThemedText>
                    <ThemedText
                      type="small"
                      style={[styles.successReportValue, { color: mainColorFeedback.successMutedText }]}>
                      {status.exportReport.rows}
                    </ThemedText>
                  </View>
                  <View style={styles.successReportRow}>
                    <ThemedText
                      type="small"
                      style={[styles.successReportLabel, { color: mainColorFeedback.successMutedText }]}>
                      Date
                    </ThemedText>
                    <ThemedText
                      type="small"
                      style={[styles.successReportValue, { color: mainColorFeedback.successMutedText }]}>
                      {formatExportTimestampForDisplay(status.exportReport.exportedAt)}
                    </ThemedText>
                  </View>
                </View>
              ) : null}
            </View>
          ) : null}

          {status.type === 'error' ? (
            <View style={styles.errorCard}>
              <Pressable
                disabled={isDatabaseBusy}
                onPress={() => setStatus({ type: 'idle' })}
                hitSlop={8}
                style={({ pressed }) => [
                  styles.dismissButtonAbsolute,
                  styles.dismissButtonError,
                  isDatabaseBusy ? styles.dismissDisabled : null,
                  pressed && !isDatabaseBusy ? styles.dismissPressed : null,
                ]}>
                <ThemedText type="smallBold" style={styles.dismissTextOnColor}>
                  ×
                </ThemedText>
              </Pressable>
              <View style={styles.statusCopy}>
                <ThemedText type="smallBold" style={styles.errorText}>
                  {status.headline}
                </ThemedText>
                {status.detail ? (
                  <ThemedText type="small" style={styles.errorText}>
                    {status.detail}
                  </ThemedText>
                ) : null}
              </View>
              {status.details.slice(0, 12).map((line) => (
                <ThemedText key={line} type="small" style={styles.errorText}>
                  • {line}
                </ThemedText>
              ))}
              {status.details.length > 12 ? (
                <ThemedText type="small" style={styles.errorText}>
                  • ...and {status.details.length - 12} more issue(s)
                </ThemedText>
              ) : null}
            </View>
          ) : null}

          <View style={styles.toolsSection}>
            <View style={[styles.toolsTitleBar, { backgroundColor: mainColor.mainColor }]}>
              <ThemedText type="smallBold" style={styles.sectionTitleText}>
                TOOLS
              </ThemedText>
              {isDatabaseBusy ? (
                <View
                  accessibilityLabel="Database busy"
                  accessibilityRole="image"
                  style={styles.toolsTitleGear}>
                  <DatabaseBusyGear
                    reduceMotion={reduceMotionEnabled}
                    discColor={mainColor.mainColorSubdued}
                  />
                </View>
              ) : null}
            </View>
            <ThemedView
              type="backgroundElement"
              style={[styles.toolsSectionBody, { borderColor: matchingCard.band }]}>
            <View style={styles.sectionBody}>
              <ThemedText type="small" themeColor="textSecondary">
                Import, export, clean and maintain your local note database.
              </ThemedText>

              <View style={styles.primaryActionsRow}>
                <Pressable
                  disabled={isDatabaseBusy}
                  onPress={() => void handleImportCsv()}
                  style={({ pressed }) => [
                    styles.primaryAction,
                    getDatabaseActionStyle({
                      isActive: isImporting,
                      isBusy: isDatabaseBusy,
                      pressed: pressed && !isDatabaseBusy,
                      activeBackground: mainColor.mainColorPressed,
                      idleBackground: mainColor.mainColor,
                      inactiveBackground: theme.backgroundSelected,
                    }),
                  ]}>
                  <ThemedText
                    style={[
                      styles.primaryActionText,
                      isImporting && theme.background !== Colors.dark.background
                        ? { color: theme.textSecondary }
                        : null,
                      isDatabaseBusy && !isImporting && theme.background !== Colors.dark.background
                        ? { color: theme.textSecondary }
                        : null,
                    ]}
                    numberOfLines={1}>
                    {isImporting ? 'Importing…' : 'Import CSV'}
                  </ThemedText>
                </Pressable>

                <Pressable
                  disabled={isDatabaseBusy}
                  onPress={() => void handleExportCsv()}
                  style={({ pressed }) => [
                    styles.primaryAction,
                    getDatabaseActionStyle({
                      isActive: isExporting,
                      isBusy: isDatabaseBusy,
                      pressed: pressed && !isDatabaseBusy,
                      activeBackground: mainColor.mainColorPressed,
                      idleBackground: mainColor.mainColor,
                      inactiveBackground: theme.backgroundSelected,
                    }),
                  ]}>
                  <ThemedText
                    style={[
                      styles.primaryActionText,
                      isExporting && theme.background !== Colors.dark.background
                        ? { color: theme.textSecondary }
                        : null,
                      isDatabaseBusy && !isExporting && theme.background !== Colors.dark.background
                        ? { color: theme.textSecondary }
                        : null,
                    ]}
                    numberOfLines={1}>
                    {isExporting ? 'Exporting…' : 'Export CSV'}
                  </ThemedText>
                </Pressable>
              </View>

              <View style={styles.dangerTitleRow}>
                <ThemedText type="smallBold" style={styles.dangerTitle}>
                  DANGER ZONE
                </ThemedText>
                <ThemedText type="smallBold" style={styles.dangerTitleEmoji}>
                  ⚠️
                </ThemedText>
              </View>
              <ThemedText type="small" themeColor="textSecondary">
                Use only when you intentionally want a fresh local database!
              </ThemedText>
              <View style={styles.secondaryActionsRow}>
                <Pressable
                  disabled={isDatabaseBusy}
                  onPress={handleClearFavorites}
                  style={({ pressed }) => [
                    styles.secondaryAction,
                    getDatabaseActionStyle({
                      isActive: isClearingFavorites,
                      isBusy: isDatabaseBusy,
                      pressed: pressed && !isDatabaseBusy,
                      activeBackground: UIColors.feedback.errorPressed,
                      idleBackground: UIColors.feedback.error,
                      inactiveBackground: theme.backgroundSelected,
                    }),
                  ]}>
                  <ThemedText style={styles.secondaryActionText} numberOfLines={1}>
                    {isClearingFavorites ? 'Clearing…' : 'Clear Favs'}
                  </ThemedText>
                </Pressable>
                <Pressable
                  disabled={isDatabaseBusy}
                  onPress={handleClearNotes}
                  style={({ pressed }) => [
                    styles.secondaryAction,
                    getDatabaseActionStyle({
                      isActive: isClearingNotes,
                      isBusy: isDatabaseBusy,
                      pressed: pressed && !isDatabaseBusy,
                      activeBackground: UIColors.feedback.errorPressed,
                      idleBackground: UIColors.feedback.error,
                      inactiveBackground: theme.backgroundSelected,
                    }),
                  ]}>
                  <ThemedText style={styles.secondaryActionText} numberOfLines={1}>
                    {isClearingNotes ? 'Clearing…' : 'Clear Notes'}
                  </ThemedText>
                </Pressable>
              </View>
              <View style={styles.secondaryActionsRow}>
                <Pressable
                  disabled={isDatabaseBusy}
                  onPress={handleCleanDatabase}
                  style={({ pressed }) => [
                    styles.secondaryAction,
                    getDatabaseActionStyle({
                      isActive: isCleaningDatabase,
                      isBusy: isDatabaseBusy,
                      pressed: pressed && !isDatabaseBusy,
                      activeBackground: UIColors.feedback.errorPressed,
                      idleBackground: UIColors.feedback.error,
                      inactiveBackground: theme.backgroundSelected,
                    }),
                  ]}>
                  <ThemedText style={styles.secondaryActionText} numberOfLines={1}>
                    {isCleaningDatabase ? 'Cleaning…' : 'Clean DB'}
                  </ThemedText>
                </Pressable>
                <Pressable
                  disabled={isDatabaseBusy}
                  onPress={handleResetDatabase}
                  style={({ pressed }) => [
                    styles.secondaryAction,
                    getDatabaseActionStyle({
                      isActive: isResettingDatabase,
                      isBusy: isDatabaseBusy,
                      pressed: pressed && !isDatabaseBusy,
                      activeBackground: UIColors.feedback.errorPressed,
                      idleBackground: UIColors.feedback.error,
                      inactiveBackground: theme.backgroundSelected,
                    }),
                  ]}>
                  <ThemedText style={styles.secondaryActionText} numberOfLines={1}>
                    {isResettingDatabase ? 'Resetting…' : 'Reset DB'}
                  </ThemedText>
                </Pressable>
              </View>
            </View>
            </ThemedView>
          </View>
        </View>
      </ThemedView>
    </ScrollView>
  );
}

function getDatabaseActionStyle({
  isActive,
  isBusy,
  pressed,
  activeBackground,
  idleBackground,
  inactiveBackground,
}: {
  isActive: boolean;
  isBusy: boolean;
  pressed: boolean;
  activeBackground: string;
  idleBackground: string;
  inactiveBackground: string;
}) {
  if (isActive || (isBusy && !isActive)) {
    return {
      backgroundColor: inactiveBackground,
      opacity: 0.6,
    };
  }

  return {
    backgroundColor: pressed ? activeBackground : idleBackground,
    opacity: 1,
  };
}

function collectCsvDuplicateErrors(validation: Extract<CsvImportValidationResult, { ok: true }>) {
  const firstLineByKey = new Map<string, number>();
  const errors: string[] = [];

  validation.notes.forEach((note, index) => {
    const csvLine = index + 2;
    const key = buildNoteDuplicateKey(note);
    const firstLine = firstLineByKey.get(key);
    if (firstLine !== undefined) {
      errors.push(`Line ${csvLine}: duplicate of line ${firstLine}.`);
      return;
    }
    firstLineByKey.set(key, csvLine);
  });

  if (errors.length === 0) {
    return [];
  }

  const preview = errors.slice(0, 3).join(' | ');
  return [
    `Detected ${errors.length} duplicate row(s) inside this CSV file.`,
    `Examples: ${preview}${errors.length > 3 ? ' | ...' : ''}`,
  ];
}

async function pickCsvFileContent() {
  const picked = await DocumentPicker.getDocumentAsync({
    multiple: false,
    copyToCacheDirectory: true,
    type: ['text/csv', 'text/comma-separated-values', 'text/plain'],
  });

  if (picked.canceled) {
    return null;
  }

  const file = picked.assets[0];
  return new File(file.uri).text();
}

async function runCsvPreflight(rawCsv: string): Promise<CsvPreflightResult> {
  const validation = validateCsvForStrictImport(rawCsv);
  if (!validation.ok) {
    return { ok: false, errors: validation.errors };
  }

  const csvDuplicateErrors = collectCsvDuplicateErrors(validation);
  if (csvDuplicateErrors.length > 0) {
    return { ok: false, errors: csvDuplicateErrors };
  }

  return { ok: true, validation };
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
    paddingBottom: Spacing.one + 7,
    paddingHorizontal: Spacing.three,
  },
  headerRow: {
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 26,
  },
  headerBack: {
    zIndex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    paddingVertical: 2,
    paddingRight: Spacing.two,
  },
  headerBackPressed: {
    opacity: 0.75,
  },
  headerBackDisabled: {
    opacity: 0.45,
  },
  headerBackLabel: {
    color: UIColors.neutral.white,
    fontSize: 16,
    fontWeight: 600,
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
    fontWeight: 700,
    marginTop: -1,
  },
  headerHelpSlot: {
    position: 'absolute',
    right: 0,
    zIndex: 1,
    height: 26,
    justifyContent: 'center',
  },
  content: {
    width: '100%',
    maxWidth: 480,
    gap: Spacing.three,
    alignSelf: 'center',
    paddingHorizontal: Spacing.three,
    marginTop: Spacing.three,
  },
  toolsSection: {
    borderRadius: 14,
    overflow: 'hidden',
  },
  toolsTitleBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
  },
  toolsSectionBody: {
    borderWidth: 1,
    borderTopWidth: 0,
    borderBottomLeftRadius: 14,
    borderBottomRightRadius: 14,
    overflow: 'hidden',
  },
  sectionBody: {
    paddingHorizontal: Spacing.two,
    paddingTop: Spacing.one,
    paddingBottom: Spacing.two,
    gap: Spacing.two,
  },
  statusCopy: {
    gap: Spacing.half,
  },
  statusHeadline: {
    fontWeight: '700',
  },
  statusDetail: {
    fontWeight: '700',
  },
  sectionTitleText: {
    color: UIColors.neutral.white,
  },
  toolsTitleGear: {
    marginLeft: Spacing.two,
  },
  primaryAction: {
    flex: 1,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.two,
  },
  primaryActionsRow: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  primaryActionText: {
    color: UIColors.neutral.white,
    fontWeight: 700,
    textAlign: 'center',
  },
  secondaryAction: {
    flex: 1,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.two,
  },
  secondaryActionsRow: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  secondaryActionText: {
    color: UIColors.neutral.white,
    fontWeight: 700,
    textAlign: 'center',
  },
  dangerTitle: {
    marginTop: 0,
  },
  dangerTitleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: Spacing.two,
  },
  dangerTitleEmoji: {
    marginLeft: Spacing.one + 1,
    marginTop: -2,
  },
  successReportBody: {
    marginTop: Spacing.one,
    gap: Spacing.one,
  },
  successReportRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.one,
  },
  successReportLabel: {
    width: 44,
  },
  successReportValue: {
    fontWeight: 700,
    flex: 1,
  },
  databaseStateCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 0,
    overflow: 'hidden',
  },
  databaseStateTitleBar: {
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
    marginBottom: Spacing.one,
  },
  databaseStateTitleText: {
    color: UIColors.neutral.white,
  },
  databaseStateBody: {
    gap: Spacing.one,
    paddingHorizontal: Spacing.two,
    paddingBottom: Spacing.one,
  },
  databaseStateRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.one,
  },
  databaseStateLabel: {
    color: UIColors.neutral.black,
    width: 92,
  },
  databaseStateValue: {
    color: UIColors.neutral.black,
    fontWeight: 700,
    flex: 1,
  },
  successBanner: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    paddingRight: Spacing.five,
  },
  errorCard: {
    borderRadius: 12,
    backgroundColor: UIColors.feedback.errorBg,
    borderColor: UIColors.feedback.error,
    borderWidth: 1,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
    paddingRight: Spacing.five,
    gap: Spacing.one,
  },
  errorText: {
    color: UIColors.feedback.error,
  },
  dismissButtonAbsolute: {
    position: 'absolute',
    top: Spacing.one,
    right: Spacing.one,
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  dismissButtonError: {
    backgroundColor: UIColors.feedback.error,
  },
  dismissPressed: {
    opacity: 0.65,
  },
  dismissDisabled: {
    opacity: 0.4,
  },
  dismissTextOnColor: {
    color: UIColors.neutral.white,
    fontSize: 12,
    lineHeight: 12,
    textAlign: 'center',
  },
});
