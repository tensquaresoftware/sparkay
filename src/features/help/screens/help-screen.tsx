import { useFocusEffect } from '@react-navigation/native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  InteractionManager,
  LayoutAnimation,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  UIManager,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ScreenScrollLayout } from '@/components/screen-scroll-layout';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { resolveHelpBackHref } from '@/features/help/constants/help-navigation';
import { getSearchHelpTagGroups } from '@/features/search/constants/search-help-tag-groups';
import { getSearchTagAliasesByField, type SearchTagField } from '@/features/search/services/query-parser';
import { HelpInlineIconRow } from '@/features/help/components/help-inline-icon';
import { HelpMatchCountBadge } from '@/features/help/components/help-match-count-badge';
import { HelpRichTextBody } from '@/features/help/components/help-rich-text-body';
import { useHelpContent } from '@/i18n/help';
import type { HelpBulletItem, HelpContent, HelpRichParagraphs } from '@/i18n/help';
import { useTranslation } from '@/i18n/use-translation';
import { BottomTabInset, Colors, Spacing, UIColors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useMainColor, useMatchingNoteCardColors } from '@/hooks/use-main-color';
import { useTheme } from '@/hooks/use-theme';
import { SystemChevron } from '@/features/tools/components/system-chevron';
import { getHeaderBarShadowStyle } from '@/shared/styles/header-bar-shadow';
import { screenHeaderBarStyles } from '@/shared/styles/screen-header-bar';
import { ScreenHeaderTitle } from '@/shared/styles/screen-header-title';

const SEARCH_SECTION_ID = 'search-reference';

/** Gap between sticky Help header and a scrolled-to subsection title bar. */
const SUBSECTION_SCROLL_TOP_GAP = Spacing.two;

type HelpScrollTarget =
  | { kind: 'aboutSparkay' }
  | { kind: 'navigationHelp' }
  | { kind: 'userInterfaceHelp' }
  | { kind: 'searchHelp' }
  | { kind: 'captureHelp' }
  | { kind: 'backupTransfer' }
  | { kind: 'backupTransferSubsection'; key: BackupTransferSubsectionKey }
  | { kind: 'subsection'; key: SearchSubsectionKey }
  | { kind: 'captureSubsection'; key: CaptureSubsectionKey }
  | { kind: 'navigationSubsection'; key: NavigationSubsectionKey }
  | { kind: 'userInterfaceSubsection'; key: UserInterfaceSubsectionKey };

/** Matches table row inner padding so copy lines up with the FILTER column. */
const FILTER_TABLE_ROW_PADDING = Spacing.one + 2;
const FILTER_TABLE_TEXT_INSET = FILTER_TABLE_ROW_PADDING + 1;

type SearchSubsectionKey = 'operators' | 'filters' | 'examples' | 'troubleshooting';

type CaptureSubsectionKey =
  | 'requiredFields'
  | 'optionalDetails'
  | 'editMode'
  | 'tips';

type NavigationSubsectionKey =
  | 'bottomTabs'
  | 'pages'
  | 'home'
  | 'capture'
  | 'search'
  | 'noteDetail'
  | 'quickFunctions'
  | 'contextualHelp';

type UserInterfaceSubsectionKey = 'language' | 'theme' | 'color';

type BackupTransferSubsectionKey = 'exportCsv' | 'importCsv';

function splitShortLongAliases(aliases: readonly string[]): { short: string; long: string } {
  if (aliases.length === 0) {
    return { short: '—', long: '—' };
  }
  if (aliases.length === 1) {
    return { short: `${aliases[0]}:`, long: '—' };
  }
  const sorted = [...aliases].sort((a, b) => a.length - b.length || a.localeCompare(b));
  return {
    short: `${sorted[0]}:`,
    long: `${sorted[sorted.length - 1]}:`,
  };
}

type FilterReferenceTableProps = {
  fields: readonly SearchTagField[];
  aliasMap: ReadonlyMap<SearchTagField, readonly string[]>;
  fieldLabels: HelpContent['fieldLabels'];
  tableHeaders: HelpContent['filterTableHeaders'];
  isDark: boolean;
  labelColor: string;
  captionColor: string;
  tableBorderColor: string;
};

type FilterTableSectionProps = FilterReferenceTableProps & {
  category: string;
  intro?: string;
  introAfterTable?: boolean;
  footnoteColor: string;
};

function FilterTableSection({
  category,
  fields,
  aliasMap,
  fieldLabels,
  tableHeaders,
  isDark,
  labelColor,
  captionColor,
  intro,
  introAfterTable,
  footnoteColor,
  tableBorderColor,
}: FilterTableSectionProps) {
  const mainColor = useMainColor();

  return (
    <View style={styles.filterGroup}>
      <View style={[styles.filterTableTab, { backgroundColor: mainColor.mainColor }]}>
        <ThemedText
          type="small"
          allowFontScaling={false}
          maxFontSizeMultiplier={1}
          style={styles.filterTableTabTitle}>
          {category}
        </ThemedText>
      </View>
      <FilterReferenceTable
        fields={fields}
        aliasMap={aliasMap}
        fieldLabels={fieldLabels}
        tableHeaders={tableHeaders}
        isDark={isDark}
        labelColor={labelColor}
        captionColor={captionColor}
        tableBorderColor={tableBorderColor}
      />
      {intro && introAfterTable ? (
        <ThemedText type="small" style={[styles.filterTableFootnote, styles.filtersAlignedText, { color: footnoteColor }]}>
          {intro}
        </ThemedText>
      ) : null}
    </View>
  );
}

function FilterReferenceTable({
  fields,
  aliasMap,
  fieldLabels,
  tableHeaders,
  isDark,
  labelColor,
  captionColor,
  tableBorderColor,
}: FilterReferenceTableProps) {
  const rowEven = isDark ? Colors.dark.background : Colors.light.background;
  const rowOdd = isDark ? Colors.dark.backgroundElement : UIColors.surface.tableRowStripeLight;
  const headerBg = isDark ? UIColors.noteCards.recent.dark.band : UIColors.noteCards.recent.light.band;
  const headerText = UIColors.neutral.white;
  const visibleFields = fields.filter((field) => {
    const aliases = aliasMap.get(field);
    return Boolean(aliases?.length);
  });

  return (
    <View>
      <View style={[styles.filterTableRow, styles.filterTableHeaderRow, { backgroundColor: headerBg }]}>
        <View style={styles.filterTableHeaderFilterCol}>
          <ThemedText
            type="small"
            allowFontScaling={false}
            maxFontSizeMultiplier={1}
            style={[styles.filterTableHeaderLabel, { color: headerText }]}>
            {tableHeaders.filter}
          </ThemedText>
        </View>
        <View style={styles.filterTableShortAliasCol}>
          <ThemedText
            type="small"
            allowFontScaling={false}
            maxFontSizeMultiplier={1}
            style={[styles.filterTableHeaderLabel, { color: headerText }]}>
            {tableHeaders.short}
          </ThemedText>
        </View>
        <View style={styles.filterTableLongAliasCol}>
          <ThemedText
            type="small"
            allowFontScaling={false}
            maxFontSizeMultiplier={1}
            style={[styles.filterTableHeaderLabel, { color: headerText }]}>
            {tableHeaders.long}
          </ThemedText>
        </View>
      </View>
      <View style={[styles.filterTableBody, { borderColor: tableBorderColor }]}>
        <View style={styles.filterTableBodyClip}>
      {visibleFields.map((field, index) => {
        const aliases = aliasMap.get(field);
        if (!aliases?.length) {
          return null;
        }
        const { short, long } = splitShortLongAliases(aliases);
        const rowBg = index % 2 === 0 ? rowEven : rowOdd;
        const isLastRow = index === visibleFields.length - 1;
        return (
          <View
            key={field}
            style={[
              styles.filterTableRow,
              { backgroundColor: rowBg },
              !isLastRow && { borderBottomWidth: 1, borderBottomColor: tableBorderColor },
            ]}>
            <ThemedText type="small" style={[styles.filterTableFilterCell, { color: labelColor }]}>
              {fieldLabels[field]}
            </ThemedText>
            <View style={styles.filterTableShortAliasCol}>
              <ThemedText
                type="small"
                numberOfLines={1}
                style={[styles.filterTableAliasText, styles.monoLine, { color: captionColor }]}
                selectable>
                {short}
              </ThemedText>
            </View>
            <View style={styles.filterTableLongAliasCol}>
              <ThemedText
                type="small"
                numberOfLines={1}
                style={[styles.filterTableAliasText, styles.monoLine, { color: captionColor }]}
                selectable>
                {long}
              </ThemedText>
            </View>
          </View>
        );
      })}
        </View>
      </View>
    </View>
  );
}

function runAccordionLayoutAnimation() {
  if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
  }
  LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
}

const ALL_SUBSECTIONS_COLLAPSED: Record<SearchSubsectionKey, boolean> = {
  operators: false,
  filters: false,
  examples: false,
  troubleshooting: false,
};

const ALL_CAPTURE_SUBSECTIONS_COLLAPSED: Record<CaptureSubsectionKey, boolean> = {
  requiredFields: false,
  optionalDetails: false,
  editMode: false,
  tips: false,
};

const ALL_NAVIGATION_SUBSECTIONS_COLLAPSED: Record<NavigationSubsectionKey, boolean> = {
  bottomTabs: false,
  pages: false,
  home: false,
  capture: false,
  search: false,
  noteDetail: false,
  quickFunctions: false,
  contextualHelp: false,
};

const ALL_USER_INTERFACE_SUBSECTIONS_COLLAPSED: Record<UserInterfaceSubsectionKey, boolean> = {
  language: false,
  theme: false,
  color: false,
};

const ALL_BACKUP_TRANSFER_SUBSECTIONS_COLLAPSED: Record<BackupTransferSubsectionKey, boolean> = {
  exportCsv: false,
  importCsv: false,
};

const BACKUP_TRANSFER_SUBSECTION_ORDER: readonly BackupTransferSubsectionKey[] = ['exportCsv', 'importCsv'];

const BACKUP_TRANSFER_SUBSECTION_A11Y: Record<
  BackupTransferSubsectionKey,
  keyof HelpContent['accessibility']
> = {
  exportCsv: 'backupExportCsv',
  importCsv: 'backupImportCsv',
};

function parseRouteParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function HelpRichBody({
  paragraphs,
  color,
  iconColor,
  introStyle,
  paragraphStyle,
}: {
  paragraphs: HelpRichParagraphs;
  color: string;
  iconColor?: string;
  introStyle?: object;
  paragraphStyle?: object;
}) {
  const inlineIconColor = iconColor ?? color;

  return (
    <>
      {paragraphs.map((segments, index) => (
        <HelpRichTextBody
          key={index}
          segments={segments}
          color={color}
          iconColor={inlineIconColor}
          style={[paragraphStyle, index === 0 ? introStyle : undefined]}
        />
      ))}
    </>
  );
}

function HelpBulletList({
  bullets,
  leadColor,
  bodyColor,
  iconColor,
  panelBackgroundColor,
}: {
  bullets: readonly HelpBulletItem[];
  leadColor: string;
  bodyColor: string;
  iconColor: string;
  /** Accordion body background — used for the example match-count digit color. */
  panelBackgroundColor: string;
}) {
  return (
    <>
      {bullets.map((bullet, bulletIndex) => (
        <View key={typeof bullet.lead === 'string' ? bullet.lead : `bullet-${bulletIndex}`}>
          <View style={styles.bulletLeadRow}>
            {bullet.leadIcons?.length ? (
              <HelpInlineIconRow icons={bullet.leadIcons} color={iconColor} />
            ) : null}
            {bullet.leadMatchCount ? (
              <HelpMatchCountBadge
                count={bullet.leadMatchCount}
                fillColor={iconColor}
                labelColor={panelBackgroundColor}
              />
            ) : null}
            {typeof bullet.lead === 'string' ? (
              <ThemedText type="smallBold" style={[styles.bulletLead, { color: leadColor }]}>
                {bullet.lead}
              </ThemedText>
            ) : (
              <HelpRichTextBody
                segments={bullet.lead}
                color={leadColor}
                iconColor={iconColor}
                boldColor={iconColor}
                style={styles.bulletLead}
              />
            )}
          </View>
          {typeof bullet.body === 'string' ? (
            <ThemedText type="small" style={[styles.bulletBody, { color: bodyColor }]}>
              {bullet.body}
            </ThemedText>
          ) : (
            <HelpRichTextBody
              segments={bullet.body}
              color={bodyColor}
              iconColor={iconColor}
              style={styles.bulletBody}
            />
          )}
        </View>
      ))}
    </>
  );
}

const NAVIGATION_SUBSECTION_ORDER: readonly NavigationSubsectionKey[] = [
  'bottomTabs',
  'pages',
  'quickFunctions',
  'home',
  'capture',
  'search',
  'noteDetail',
  'contextualHelp',
];

const NAVIGATION_SUBSECTION_A11Y: Record<NavigationSubsectionKey, keyof HelpContent['accessibility']> = {
  bottomTabs: 'navigationBottomTabs',
  pages: 'navigationPages',
  home: 'navigationHome',
  capture: 'navigationCapture',
  search: 'navigationSearch',
  noteDetail: 'navigationNoteDetail',
  quickFunctions: 'navigationQuickFunctions',
  contextualHelp: 'navigationContextualHelp',
};

const USER_INTERFACE_SUBSECTION_ORDER: readonly UserInterfaceSubsectionKey[] = [
  'language',
  'theme',
  'color',
];

const USER_INTERFACE_SUBSECTION_A11Y: Record<
  UserInterfaceSubsectionKey,
  keyof HelpContent['accessibility']
> = {
  language: 'userInterfaceLanguage',
  theme: 'userInterfaceTheme',
  color: 'userInterfaceColor',
};

export function HelpScreen() {
  const { t } = useTranslation();
  const help = useHelpContent();
  const searchTagGroups = getSearchHelpTagGroups(help);
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const isDark = useColorScheme() === 'dark';
  const theme = useTheme();
  const mainColor = useMainColor();
  const params = useLocalSearchParams<{
    section?: string | string[];
    showBack?: string | string[];
    returnTo?: string | string[];
  }>();
  const section = parseRouteParam(params.section);
  const showBackParam = parseRouteParam(params.showBack);
  const returnTo = parseRouteParam(params.returnTo);
  const showBackButton = showBackParam === '1' || showBackParam === 'true';

  const handleHelpBack = useCallback(() => {
    const backHref = resolveHelpBackHref(returnTo);
    if (backHref) {
      router.replace(backHref);
      return;
    }
    router.back();
  }, [returnTo, router]);
  const scrollRef = useRef<ScrollView>(null);
  const contentRef = useRef<View>(null);
  const aboutSparkayHeaderRef = useRef<View>(null);
  const searchHelpHeaderRef = useRef<View>(null);
  const captureHelpHeaderRef = useRef<View>(null);
  const navigationHeaderRef = useRef<View>(null);
  const userInterfaceHeaderRef = useRef<View>(null);
  const backupTransferHeaderRef = useRef<View>(null);
  const subsectionHeaderRefs = useRef<Partial<Record<SearchSubsectionKey, View | null>>>({});
  const captureSubsectionHeaderRefs = useRef<Partial<Record<CaptureSubsectionKey, View | null>>>({});
  const navigationSubsectionHeaderRefs = useRef<Partial<Record<NavigationSubsectionKey, View | null>>>({});
  const userInterfaceSubsectionHeaderRefs = useRef<Partial<Record<UserInterfaceSubsectionKey, View | null>>>({});
  const backupTransferSubsectionHeaderRefs = useRef<Partial<Record<BackupTransferSubsectionKey, View | null>>>({});
  const pendingScrollTargetRef = useRef<HelpScrollTarget | null>(null);
  const searchHelpExpandedRef = useRef(false);
  const captureExpandedRef = useRef(false);
  const navigationExpandedRef = useRef(false);
  const userInterfaceExpandedRef = useRef(false);
  const backupTransferExpandedRef = useRef(false);
  const subsectionOpenRef = useRef(ALL_SUBSECTIONS_COLLAPSED);
  const captureSubsectionOpenRef = useRef(ALL_CAPTURE_SUBSECTIONS_COLLAPSED);
  const navigationSubsectionOpenRef = useRef(ALL_NAVIGATION_SUBSECTIONS_COLLAPSED);
  const userInterfaceSubsectionOpenRef = useRef(ALL_USER_INTERFACE_SUBSECTIONS_COLLAPSED);
  const backupTransferSubsectionOpenRef = useRef(ALL_BACKUP_TRANSFER_SUBSECTIONS_COLLAPSED);
  const [aboutSparkayExpanded, setAboutSparkayExpanded] = useState(true);
  const [navigationExpanded, setNavigationExpanded] = useState(false);
  const [userInterfaceExpanded, setUserInterfaceExpanded] = useState(false);
  const [searchHelpExpanded, setSearchHelpExpanded] = useState(false);
  const [captureExpanded, setCaptureExpanded] = useState(false);
  const [backupTransferExpanded, setBackupTransferExpanded] = useState(false);
  const [subsectionOpen, setSubsectionOpen] = useState(ALL_SUBSECTIONS_COLLAPSED);
  const [captureSubsectionOpen, setCaptureSubsectionOpen] = useState(ALL_CAPTURE_SUBSECTIONS_COLLAPSED);
  const [navigationSubsectionOpen, setNavigationSubsectionOpen] = useState(ALL_NAVIGATION_SUBSECTIONS_COLLAPSED);
  const [userInterfaceSubsectionOpen, setUserInterfaceSubsectionOpen] = useState(
    ALL_USER_INTERFACE_SUBSECTIONS_COLLAPSED,
  );
  const [backupTransferSubsectionOpen, setBackupTransferSubsectionOpen] = useState(
    ALL_BACKUP_TRANSFER_SUBSECTIONS_COLLAPSED,
  );
  searchHelpExpandedRef.current = searchHelpExpanded;
  navigationExpandedRef.current = navigationExpanded;
  userInterfaceExpandedRef.current = userInterfaceExpanded;
  captureExpandedRef.current = captureExpanded;
  backupTransferExpandedRef.current = backupTransferExpanded;
  subsectionOpenRef.current = subsectionOpen;
  captureSubsectionOpenRef.current = captureSubsectionOpen;
  navigationSubsectionOpenRef.current = navigationSubsectionOpen;
  userInterfaceSubsectionOpenRef.current = userInterfaceSubsectionOpen;
  backupTransferSubsectionOpenRef.current = backupTransferSubsectionOpen;

  const aliasMap = getSearchTagAliasesByField();

  const syncAccordionStateFromRoute = useCallback(() => {
    if (section === 'search') {
      setAboutSparkayExpanded(false);
      setNavigationExpanded(false);
      setUserInterfaceExpanded(false);
      setSearchHelpExpanded(true);
      setCaptureExpanded(false);
      setBackupTransferExpanded(false);
      setSubsectionOpen({ ...ALL_SUBSECTIONS_COLLAPSED });
      setCaptureSubsectionOpen({ ...ALL_CAPTURE_SUBSECTIONS_COLLAPSED });
      setBackupTransferSubsectionOpen({ ...ALL_BACKUP_TRANSFER_SUBSECTIONS_COLLAPSED });
      setNavigationSubsectionOpen({ ...ALL_NAVIGATION_SUBSECTIONS_COLLAPSED });
      setUserInterfaceSubsectionOpen({ ...ALL_USER_INTERFACE_SUBSECTIONS_COLLAPSED });
      pendingScrollTargetRef.current = { kind: 'searchHelp' };
      return;
    }
    if (section === 'capture') {
      setAboutSparkayExpanded(false);
      setNavigationExpanded(false);
      setUserInterfaceExpanded(false);
      setSearchHelpExpanded(false);
      setCaptureExpanded(true);
      setBackupTransferExpanded(false);
      setSubsectionOpen({ ...ALL_SUBSECTIONS_COLLAPSED });
      setCaptureSubsectionOpen({ ...ALL_CAPTURE_SUBSECTIONS_COLLAPSED });
      setBackupTransferSubsectionOpen({ ...ALL_BACKUP_TRANSFER_SUBSECTIONS_COLLAPSED });
      setNavigationSubsectionOpen({ ...ALL_NAVIGATION_SUBSECTIONS_COLLAPSED });
      setUserInterfaceSubsectionOpen({ ...ALL_USER_INTERFACE_SUBSECTIONS_COLLAPSED });
      pendingScrollTargetRef.current = { kind: 'captureHelp' };
      return;
    }
    if (section === 'backup') {
      setAboutSparkayExpanded(false);
      setNavigationExpanded(false);
      setUserInterfaceExpanded(false);
      setSearchHelpExpanded(false);
      setCaptureExpanded(false);
      setBackupTransferExpanded(true);
      setSubsectionOpen({ ...ALL_SUBSECTIONS_COLLAPSED });
      setCaptureSubsectionOpen({ ...ALL_CAPTURE_SUBSECTIONS_COLLAPSED });
      setBackupTransferSubsectionOpen({ ...ALL_BACKUP_TRANSFER_SUBSECTIONS_COLLAPSED });
      setNavigationSubsectionOpen({ ...ALL_NAVIGATION_SUBSECTIONS_COLLAPSED });
      setUserInterfaceSubsectionOpen({ ...ALL_USER_INTERFACE_SUBSECTIONS_COLLAPSED });
      pendingScrollTargetRef.current = { kind: 'backupTransfer' };
      return;
    }
    if (section === 'about') {
      setAboutSparkayExpanded(true);
      setNavigationExpanded(false);
      setUserInterfaceExpanded(false);
      setSearchHelpExpanded(false);
      setCaptureExpanded(false);
      setBackupTransferExpanded(false);
      setSubsectionOpen({ ...ALL_SUBSECTIONS_COLLAPSED });
      setCaptureSubsectionOpen({ ...ALL_CAPTURE_SUBSECTIONS_COLLAPSED });
      setBackupTransferSubsectionOpen({ ...ALL_BACKUP_TRANSFER_SUBSECTIONS_COLLAPSED });
      setNavigationSubsectionOpen({ ...ALL_NAVIGATION_SUBSECTIONS_COLLAPSED });
      setUserInterfaceSubsectionOpen({ ...ALL_USER_INTERFACE_SUBSECTIONS_COLLAPSED });
      pendingScrollTargetRef.current = { kind: 'aboutSparkay' };
      return;
    }
    if (section === 'userInterface') {
      setAboutSparkayExpanded(false);
      setNavigationExpanded(false);
      setUserInterfaceExpanded(true);
      setSearchHelpExpanded(false);
      setCaptureExpanded(false);
      setBackupTransferExpanded(false);
      setSubsectionOpen({ ...ALL_SUBSECTIONS_COLLAPSED });
      setCaptureSubsectionOpen({ ...ALL_CAPTURE_SUBSECTIONS_COLLAPSED });
      setBackupTransferSubsectionOpen({ ...ALL_BACKUP_TRANSFER_SUBSECTIONS_COLLAPSED });
      setNavigationSubsectionOpen({ ...ALL_NAVIGATION_SUBSECTIONS_COLLAPSED });
      setUserInterfaceSubsectionOpen({ ...ALL_USER_INTERFACE_SUBSECTIONS_COLLAPSED });
      pendingScrollTargetRef.current = { kind: 'userInterfaceHelp' };
      return;
    }
    setAboutSparkayExpanded(true);
    setNavigationExpanded(false);
    setUserInterfaceExpanded(false);
    setSearchHelpExpanded(false);
    setCaptureExpanded(false);
    setBackupTransferExpanded(false);
    setSubsectionOpen({ ...ALL_SUBSECTIONS_COLLAPSED });
    setCaptureSubsectionOpen({ ...ALL_CAPTURE_SUBSECTIONS_COLLAPSED });
    setBackupTransferSubsectionOpen({ ...ALL_BACKUP_TRANSFER_SUBSECTIONS_COLLAPSED });
    setNavigationSubsectionOpen({ ...ALL_NAVIGATION_SUBSECTIONS_COLLAPSED });
    setUserInterfaceSubsectionOpen({ ...ALL_USER_INTERFACE_SUBSECTIONS_COLLAPSED });
    pendingScrollTargetRef.current = null;
  }, [section]);

  useEffect(() => {
    syncAccordionStateFromRoute();
  }, [syncAccordionStateFromRoute]);

  useFocusEffect(
    useCallback(() => {
      syncAccordionStateFromRoute();
    }, [syncAccordionStateFromRoute]),
  );

  const scrollContentChildBelowHeader = useCallback((target: View | null, topGap = SUBSECTION_SCROLL_TOP_GAP) => {
    const content = contentRef.current;
    if (!content || !target) {
      return;
    }
    target.measureLayout(
      content,
      (_x, y) => {
        // Sticky Help header already pins the top of the viewport; do not add headerBarHeight here.
        scrollRef.current?.scrollTo({
          y: Math.max(0, Spacing.three + y - topGap),
          animated: true,
        });
      },
      () => {
        // measureLayout failed (e.g. node not ready); ignore
      },
    );
  }, []);

  const runPendingHelpScroll = useCallback(() => {
    const pending = pendingScrollTargetRef.current;
    if (!pending) {
      return;
    }

    const isReady =
      pending.kind === 'aboutSparkay'
        ? aboutSparkayExpanded
        : pending.kind === 'navigationHelp'
          ? navigationExpanded
          : pending.kind === 'userInterfaceHelp'
            ? userInterfaceExpanded
            : pending.kind === 'searchHelp'
              ? searchHelpExpanded
              : pending.kind === 'captureHelp'
                ? captureExpanded
                : pending.kind === 'backupTransfer'
                  ? backupTransferExpanded
                  : pending.kind === 'backupTransferSubsection'
                    ? backupTransferExpanded && backupTransferSubsectionOpen[pending.key]
                    : pending.kind === 'captureSubsection'
                      ? captureExpanded && captureSubsectionOpen[pending.key]
                      : pending.kind === 'navigationSubsection'
                        ? navigationExpanded && navigationSubsectionOpen[pending.key]
                        : pending.kind === 'userInterfaceSubsection'
                          ? userInterfaceExpanded && userInterfaceSubsectionOpen[pending.key]
                          : subsectionOpen[pending.key];
    if (!isReady) {
      return;
    }

    pendingScrollTargetRef.current = null;
    const target =
      pending.kind === 'aboutSparkay'
        ? aboutSparkayHeaderRef.current
        : pending.kind === 'navigationHelp'
          ? navigationHeaderRef.current
          : pending.kind === 'userInterfaceHelp'
            ? userInterfaceHeaderRef.current
            : pending.kind === 'searchHelp'
              ? searchHelpHeaderRef.current
              : pending.kind === 'captureHelp'
                ? captureHelpHeaderRef.current
                : pending.kind === 'backupTransfer'
                  ? backupTransferHeaderRef.current
                  : pending.kind === 'backupTransferSubsection'
                    ? (backupTransferSubsectionHeaderRefs.current[pending.key] ?? null)
                    : pending.kind === 'captureSubsection'
                      ? (captureSubsectionHeaderRefs.current[pending.key] ?? null)
                      : pending.kind === 'navigationSubsection'
                        ? (navigationSubsectionHeaderRefs.current[pending.key] ?? null)
                        : pending.kind === 'userInterfaceSubsection'
                          ? (userInterfaceSubsectionHeaderRefs.current[pending.key] ?? null)
                          : (subsectionHeaderRefs.current[pending.key] ?? null);
    scrollContentChildBelowHeader(target);
  }, [
    aboutSparkayExpanded,
    navigationExpanded,
    userInterfaceExpanded,
    searchHelpExpanded,
    captureExpanded,
    backupTransferExpanded,
    backupTransferSubsectionOpen,
    captureSubsectionOpen,
    navigationSubsectionOpen,
    userInterfaceSubsectionOpen,
    subsectionOpen,
    scrollContentChildBelowHeader,
  ]);

  useEffect(() => {
    if (!pendingScrollTargetRef.current) {
      return;
    }
    const task = InteractionManager.runAfterInteractions(() => {
      runPendingHelpScroll();
    });
    return () => task.cancel();
  }, [
    aboutSparkayExpanded,
    navigationExpanded,
    userInterfaceExpanded,
    searchHelpExpanded,
    captureExpanded,
    backupTransferExpanded,
    backupTransferSubsectionOpen,
    captureSubsectionOpen,
    navigationSubsectionOpen,
    userInterfaceSubsectionOpen,
    subsectionOpen,
    runPendingHelpScroll,
  ]);

  const toggleAboutSparkay = useCallback(() => {
    runAccordionLayoutAnimation();
    setAboutSparkayExpanded((wasOpen) => {
      const willOpen = !wasOpen;
      if (willOpen) {
        setNavigationExpanded(false);
        setUserInterfaceExpanded(false);
        setSearchHelpExpanded(false);
        setCaptureExpanded(false);
        setBackupTransferExpanded(false);
      }
      return willOpen;
    });
  }, []);

  const toggleNavigation = useCallback(() => {
    runAccordionLayoutAnimation();
    const opening = !navigationExpandedRef.current;
    setNavigationExpanded((wasOpen) => {
      const willOpen = !wasOpen;
      if (willOpen) {
        setAboutSparkayExpanded(false);
        setUserInterfaceExpanded(false);
        setSearchHelpExpanded(false);
        setCaptureExpanded(false);
        setBackupTransferExpanded(false);
      }
      return willOpen;
    });
    if (opening) {
      pendingScrollTargetRef.current = { kind: 'navigationHelp' };
    }
  }, []);

  const toggleUserInterface = useCallback(() => {
    runAccordionLayoutAnimation();
    const opening = !userInterfaceExpandedRef.current;
    setUserInterfaceExpanded((wasOpen) => {
      const willOpen = !wasOpen;
      if (willOpen) {
        setAboutSparkayExpanded(false);
        setNavigationExpanded(false);
        setSearchHelpExpanded(false);
        setCaptureExpanded(false);
        setBackupTransferExpanded(false);
      }
      return willOpen;
    });
    if (opening) {
      pendingScrollTargetRef.current = { kind: 'userInterfaceHelp' };
    }
  }, []);

  const toggleSearchHelp = useCallback(() => {
    runAccordionLayoutAnimation();
    const opening = !searchHelpExpandedRef.current;
    setSearchHelpExpanded((wasOpen) => {
      const willOpen = !wasOpen;
      if (willOpen) {
        setNavigationExpanded(false);
        setUserInterfaceExpanded(false);
        setCaptureExpanded(false);
        setAboutSparkayExpanded(false);
        setBackupTransferExpanded(false);
      }
      return willOpen;
    });
    if (opening) {
      pendingScrollTargetRef.current = { kind: 'searchHelp' };
    }
  }, []);

  const toggleCapture = useCallback(() => {
    runAccordionLayoutAnimation();
    const opening = !captureExpandedRef.current;
    setCaptureExpanded((wasOpen) => {
      const willOpen = !wasOpen;
      if (willOpen) {
        setNavigationExpanded(false);
        setUserInterfaceExpanded(false);
        setSearchHelpExpanded(false);
        setAboutSparkayExpanded(false);
        setBackupTransferExpanded(false);
      }
      return willOpen;
    });
    if (opening) {
      pendingScrollTargetRef.current = { kind: 'captureHelp' };
    }
  }, []);

  const toggleBackupTransfer = useCallback(() => {
    runAccordionLayoutAnimation();
    const opening = !backupTransferExpandedRef.current;
    setBackupTransferExpanded((wasOpen) => {
      const willOpen = !wasOpen;
      if (willOpen) {
        setNavigationExpanded(false);
        setUserInterfaceExpanded(false);
        setSearchHelpExpanded(false);
        setCaptureExpanded(false);
        setAboutSparkayExpanded(false);
      }
      return willOpen;
    });
    if (opening) {
      pendingScrollTargetRef.current = { kind: 'backupTransfer' };
    }
  }, []);

  const toggleNavigationSubsection = useCallback((key: NavigationSubsectionKey) => {
    runAccordionLayoutAnimation();
    const opening = !navigationSubsectionOpenRef.current[key];
    setNavigationSubsectionOpen((prev) => {
      if (prev[key]) {
        return { ...ALL_NAVIGATION_SUBSECTIONS_COLLAPSED };
      }
      return { ...ALL_NAVIGATION_SUBSECTIONS_COLLAPSED, [key]: true };
    });
    if (opening) {
      pendingScrollTargetRef.current = { kind: 'navigationSubsection', key };
    }
  }, []);

  const toggleUserInterfaceSubsection = useCallback((key: UserInterfaceSubsectionKey) => {
    runAccordionLayoutAnimation();
    const opening = !userInterfaceSubsectionOpenRef.current[key];
    setUserInterfaceSubsectionOpen((prev) => {
      if (prev[key]) {
        return { ...ALL_USER_INTERFACE_SUBSECTIONS_COLLAPSED };
      }
      return { ...ALL_USER_INTERFACE_SUBSECTIONS_COLLAPSED, [key]: true };
    });
    if (opening) {
      pendingScrollTargetRef.current = { kind: 'userInterfaceSubsection', key };
    }
  }, []);

  const toggleSubsection = useCallback((key: SearchSubsectionKey) => {
    runAccordionLayoutAnimation();
    const opening = !subsectionOpenRef.current[key];
    setSubsectionOpen((prev) => {
      if (prev[key]) {
        return { ...ALL_SUBSECTIONS_COLLAPSED };
      }
      return { ...ALL_SUBSECTIONS_COLLAPSED, [key]: true };
    });
    if (opening) {
      pendingScrollTargetRef.current = { kind: 'subsection', key };
    }
  }, []);

  const toggleCaptureSubsection = useCallback((key: CaptureSubsectionKey) => {
    runAccordionLayoutAnimation();
    const opening = !captureSubsectionOpenRef.current[key];
    setCaptureSubsectionOpen((prev) => {
      if (prev[key]) {
        return { ...ALL_CAPTURE_SUBSECTIONS_COLLAPSED };
      }
      return { ...ALL_CAPTURE_SUBSECTIONS_COLLAPSED, [key]: true };
    });
    if (opening) {
      pendingScrollTargetRef.current = { kind: 'captureSubsection', key };
    }
  }, []);

  const toggleBackupTransferSubsection = useCallback((key: BackupTransferSubsectionKey) => {
    runAccordionLayoutAnimation();
    const opening = !backupTransferSubsectionOpenRef.current[key];
    setBackupTransferSubsectionOpen((prev) => {
      if (prev[key]) {
        return { ...ALL_BACKUP_TRANSFER_SUBSECTIONS_COLLAPSED };
      }
      return { ...ALL_BACKUP_TRANSFER_SUBSECTIONS_COLLAPSED, [key]: true };
    });
    if (opening) {
      pendingScrollTargetRef.current = { kind: 'backupTransferSubsection', key };
    }
  }, []);

  const neutralCardBorder =
    theme.background === Colors.dark.background ? UIColors.input.borderDark : UIColors.input.borderLight;
  const matchingCard = useMatchingNoteCardColors();
  const recentCard =
    theme.background === Colors.dark.background ? UIColors.noteCards.recent.dark : UIColors.noteCards.recent.light;
  const recentCaptionColor =
    theme.background === Colors.dark.background ? Colors.dark.textSecondary : Colors.light.textSecondary;
  const pageBackground = theme.background;
  const nestedAccordionBodyBg = isDark ? recentCard.background : Colors.light.background;
  const filterTableBorderColor = isDark ? neutralCardBorder : UIColors.surface.tableBorderLight;
  const scrollBottomPadding = BottomTabInset + insets.bottom + Spacing.three;

  return (
    <ScreenScrollLayout
      ref={scrollRef}
      style={{ backgroundColor: pageBackground }}
      contentContainerStyle={[
        styles.scrollContent,
        { backgroundColor: pageBackground, paddingBottom: scrollBottomPadding },
      ]}
      header={
        <View
          style={[
            screenHeaderBarStyles.bar,
            { paddingTop: insets.top + Spacing.half, backgroundColor: mainColor.mainColor },
            getHeaderBarShadowStyle(isDark, mainColor),
          ]}>
          <View style={screenHeaderBarStyles.row}>
            {showBackButton ? (
              <Pressable
                onPress={handleHelpBack}
                accessibilityRole="button"
                accessibilityLabel={t('common.back')}
                hitSlop={12}
                style={({ pressed }) => [
                  screenHeaderBarStyles.headerBackButton,
                  pressed ? styles.headerBackPressed : null,
                ]}>
                <SystemChevron direction="back" color={UIColors.neutral.white} />
                <ThemedText style={screenHeaderBarStyles.headerBackLabel}>{t('common.back')}</ThemedText>
              </Pressable>
            ) : null}
            <ScreenHeaderTitle
              style={screenHeaderBarStyles.titleOverlay}
              accessibilityRole="header"
              accessibilityLabel={t('help.title')}>
              {t('help.title')}
            </ScreenHeaderTitle>
          </View>
        </View>
      }>
      <ThemedView style={[styles.container, { backgroundColor: pageBackground }]}>
        <View style={styles.content} ref={contentRef}>
          <ThemedView
            type="backgroundElement"
            style={[styles.sectionCard, { borderColor: matchingCard.band, backgroundColor: matchingCard.background }]}>
            <Pressable
              onPress={toggleAboutSparkay}
              accessibilityRole="button"
              accessibilityState={{ expanded: aboutSparkayExpanded }}
              accessibilityLabel={help.accessibility.aboutSparkay}>
              <View
                ref={aboutSparkayHeaderRef}
                style={[styles.accordionParentHeader, { backgroundColor: matchingCard.band }]}>
                <ThemedText
                  type="smallBold"
                  style={[styles.parentBlockTitle, { color: matchingCard.artistText }]}>
                  {help.sections.aboutSparkay.title}
                </ThemedText>
                <Ionicons
                  name={aboutSparkayExpanded ? 'chevron-down' : 'chevron-forward'}
                  size={20}
                  color={matchingCard.artistText}
                  accessibilityElementsHidden
                  importantForAccessibility="no-hide-descendants"
                />
              </View>
            </Pressable>
            {aboutSparkayExpanded ? (
              <View style={[styles.sectionBody, { backgroundColor: matchingCard.background }]}>
                <HelpRichBody
                  paragraphs={help.sections.aboutSparkay.paragraphs}
                  color={matchingCard.captionText}
                  iconColor={mainColor.mainColor}
                />
              </View>
            ) : null}
          </ThemedView>

          <ThemedView
            type="backgroundElement"
            style={[styles.sectionCard, { borderColor: matchingCard.band, backgroundColor: matchingCard.background }]}>
            <Pressable
              onPress={toggleCapture}
              accessibilityRole="button"
              accessibilityState={{ expanded: captureExpanded }}
              accessibilityLabel={help.accessibility.captureNotesHelp}>
              <View
                ref={captureHelpHeaderRef}
                style={[styles.accordionParentHeader, { backgroundColor: matchingCard.band }]}>
                <ThemedText
                  type="smallBold"
                  style={[styles.parentBlockTitle, { color: matchingCard.artistText }]}>
                  {help.sections.captureNotes.title}
                </ThemedText>
                <Ionicons
                  name={captureExpanded ? 'chevron-down' : 'chevron-forward'}
                  size={20}
                  color={matchingCard.artistText}
                  accessibilityElementsHidden
                  importantForAccessibility="no-hide-descendants"
                />
              </View>
            </Pressable>
            {captureExpanded ? (
              <View style={[styles.searchHelpInner, { backgroundColor: matchingCard.background }]}>
                <HelpRichBody
                  paragraphs={help.sections.captureNotes.intro}
                  color={matchingCard.captionText}
                  introStyle={styles.searchHelpIntro}
                />

                <View style={[styles.nestedAccordion, { borderColor: mainColor.mainColorBorder }]}>
                  <Pressable
                    onPress={() => toggleCaptureSubsection('requiredFields')}
                    accessibilityRole="button"
                    accessibilityState={{ expanded: captureSubsectionOpen.requiredFields }}
                    accessibilityLabel={help.accessibility.requiredFields}>
                    <View
                      ref={(node) => {
                        captureSubsectionHeaderRefs.current.requiredFields = node;
                      }}
                      style={[styles.nestedAccordionHeader, { backgroundColor: mainColor.mainColor }]}>
                      <ThemedText
                        type="smallBold"
                        style={[styles.nestedAccordionTitle, { color: matchingCard.artistText }]}>
                        {help.sections.captureNotes.subsections.requiredFields.title}
                      </ThemedText>
                      <Ionicons
                        name={captureSubsectionOpen.requiredFields ? 'chevron-down' : 'chevron-forward'}
                        size={18}
                        color={matchingCard.artistText}
                        accessibilityElementsHidden
                        importantForAccessibility="no-hide-descendants"
                      />
                    </View>
                  </Pressable>
                  {captureSubsectionOpen.requiredFields ? (
                    <View
                      style={[
                        styles.nestedAccordionBody,
                        styles.searchHelpSubsectionBody,
                        { backgroundColor: nestedAccordionBodyBg },
                      ]}>
                      <HelpRichBody
                        paragraphs={help.sections.captureNotes.subsections.requiredFields.paragraphs}
                        color={recentCaptionColor}
                      />
                    </View>
                  ) : null}
                </View>

                <View style={[styles.nestedAccordion, { borderColor: mainColor.mainColorBorder }]}>
                  <Pressable
                    onPress={() => toggleCaptureSubsection('optionalDetails')}
                    accessibilityRole="button"
                    accessibilityState={{ expanded: captureSubsectionOpen.optionalDetails }}
                    accessibilityLabel={help.accessibility.optionalDetails}>
                    <View
                      ref={(node) => {
                        captureSubsectionHeaderRefs.current.optionalDetails = node;
                      }}
                      style={[styles.nestedAccordionHeader, { backgroundColor: mainColor.mainColor }]}>
                      <ThemedText
                        type="smallBold"
                        style={[styles.nestedAccordionTitle, { color: matchingCard.artistText }]}>
                        {help.sections.captureNotes.subsections.optionalDetails.title}
                      </ThemedText>
                      <Ionicons
                        name={captureSubsectionOpen.optionalDetails ? 'chevron-down' : 'chevron-forward'}
                        size={18}
                        color={matchingCard.artistText}
                        accessibilityElementsHidden
                        importantForAccessibility="no-hide-descendants"
                      />
                    </View>
                  </Pressable>
                  {captureSubsectionOpen.optionalDetails ? (
                    <View
                      style={[
                        styles.nestedAccordionBody,
                        styles.searchHelpSubsectionBody,
                        { backgroundColor: nestedAccordionBodyBg },
                      ]}>
                      <HelpRichBody
                        paragraphs={help.sections.captureNotes.subsections.optionalDetails.paragraphs}
                        color={recentCaptionColor}
                      />
                    </View>
                  ) : null}
                </View>

                <View style={[styles.nestedAccordion, { borderColor: mainColor.mainColorBorder }]}>
                  <Pressable
                    onPress={() => toggleCaptureSubsection('editMode')}
                    accessibilityRole="button"
                    accessibilityState={{ expanded: captureSubsectionOpen.editMode }}
                    accessibilityLabel={help.accessibility.editNote}>
                    <View
                      ref={(node) => {
                        captureSubsectionHeaderRefs.current.editMode = node;
                      }}
                      style={[styles.nestedAccordionHeader, { backgroundColor: mainColor.mainColor }]}>
                      <ThemedText
                        type="smallBold"
                        style={[styles.nestedAccordionTitle, { color: matchingCard.artistText }]}>
                        {help.sections.captureNotes.subsections.editNote.title}
                      </ThemedText>
                      <Ionicons
                        name={captureSubsectionOpen.editMode ? 'chevron-down' : 'chevron-forward'}
                        size={18}
                        color={matchingCard.artistText}
                        accessibilityElementsHidden
                        importantForAccessibility="no-hide-descendants"
                      />
                    </View>
                  </Pressable>
                  {captureSubsectionOpen.editMode ? (
                    <View
                      style={[
                        styles.nestedAccordionBody,
                        styles.searchHelpSubsectionBody,
                        { backgroundColor: nestedAccordionBodyBg },
                      ]}>
                      <HelpRichBody
                        paragraphs={help.sections.captureNotes.subsections.editNote.paragraphs}
                        color={recentCaptionColor}
                      />
                    </View>
                  ) : null}
                </View>

                <View style={[styles.nestedAccordion, { borderColor: mainColor.mainColorBorder }]}>
                  <Pressable
                    onPress={() => toggleCaptureSubsection('tips')}
                    accessibilityRole="button"
                    accessibilityState={{ expanded: captureSubsectionOpen.tips }}
                    accessibilityLabel={help.accessibility.tips}>
                    <View
                      ref={(node) => {
                        captureSubsectionHeaderRefs.current.tips = node;
                      }}
                      style={[styles.nestedAccordionHeader, { backgroundColor: mainColor.mainColor }]}>
                      <ThemedText
                        type="smallBold"
                        style={[styles.nestedAccordionTitle, { color: matchingCard.artistText }]}>
                        {help.sections.captureNotes.subsections.tips.title}
                      </ThemedText>
                      <Ionicons
                        name={captureSubsectionOpen.tips ? 'chevron-down' : 'chevron-forward'}
                        size={18}
                        color={matchingCard.artistText}
                        accessibilityElementsHidden
                        importantForAccessibility="no-hide-descendants"
                      />
                    </View>
                  </Pressable>
                  {captureSubsectionOpen.tips ? (
                    <View
                      style={[
                        styles.nestedAccordionBody,
                        styles.searchHelpSubsectionBody,
                        { backgroundColor: nestedAccordionBodyBg },
                      ]}>
                      <HelpRichBody
                        paragraphs={help.sections.captureNotes.subsections.tips.paragraphs}
                        color={recentCaptionColor}
                      />
                    </View>
                  ) : null}
                </View>
              </View>
            ) : null}
          </ThemedView>
          <ThemedView
            type="backgroundElement"
            style={[styles.sectionCard, { borderColor: matchingCard.band, backgroundColor: matchingCard.background }]}>
            <Pressable
              onPress={toggleSearchHelp}
              accessibilityRole="button"
              accessibilityState={{ expanded: searchHelpExpanded }}
              accessibilityLabel={help.accessibility.searchNotesHelp}>
              <View
                ref={searchHelpHeaderRef}
                style={[styles.accordionParentHeader, { backgroundColor: matchingCard.band }]}>
                <ThemedText
                  type="smallBold"
                  style={[styles.parentBlockTitle, { color: matchingCard.artistText }]}>
                  {help.sections.searchForNotes.title}
                </ThemedText>
                <Ionicons
                  name={searchHelpExpanded ? 'chevron-down' : 'chevron-forward'}
                  size={20}
                  color={matchingCard.artistText}
                  accessibilityElementsHidden
                  importantForAccessibility="no-hide-descendants"
                />
              </View>
            </Pressable>
            {searchHelpExpanded ? (
              <View style={[styles.searchHelpInner, { backgroundColor: matchingCard.background }]}>
                <HelpRichBody
                  paragraphs={help.sections.searchForNotes.intro}
                  color={matchingCard.captionText}
                  introStyle={styles.searchHelpIntro}
                />

                <View style={[styles.nestedAccordion, { borderColor: mainColor.mainColorBorder }]}>
                  <Pressable
                    onPress={() => toggleSubsection('operators')}
                    accessibilityRole="button"
                    accessibilityState={{ expanded: subsectionOpen.operators }}
                    accessibilityLabel={help.accessibility.operatorsAndQuotes}>
                    <View
                      ref={(node) => {
                        subsectionHeaderRefs.current.operators = node;
                      }}
                      style={[styles.nestedAccordionHeader, { backgroundColor: mainColor.mainColor }]}>
                      <ThemedText
                        type="smallBold"
                        style={[styles.nestedAccordionTitle, { color: matchingCard.artistText }]}>
                        {help.sections.searchForNotes.subsections.operators.title}
                      </ThemedText>
                      <Ionicons
                        name={subsectionOpen.operators ? 'chevron-down' : 'chevron-forward'}
                        size={18}
                        color={matchingCard.artistText}
                        accessibilityElementsHidden
                        importantForAccessibility="no-hide-descendants"
                      />
                    </View>
                  </Pressable>
                  {subsectionOpen.operators ? (
                    <View style={[styles.nestedAccordionBody, styles.searchHelpSubsectionBody, { backgroundColor: nestedAccordionBodyBg }]}>
                      <HelpBulletList
                        bullets={help.sections.searchForNotes.subsections.operators.bullets}
                        leadColor={recentCard.valueText}
                        bodyColor={recentCaptionColor}
                        iconColor={mainColor.mainColor}
                        panelBackgroundColor={nestedAccordionBodyBg}
                      />
                    </View>
                  ) : null}
                </View>

                <View nativeID={SEARCH_SECTION_ID} style={styles.filtersAnchor}>
                  <View style={[styles.nestedAccordion, { borderColor: mainColor.mainColorBorder }]}>
                    <Pressable
                      onPress={() => toggleSubsection('filters')}
                      accessibilityRole="button"
                      accessibilityState={{ expanded: subsectionOpen.filters }}
                      accessibilityLabel={help.accessibility.filters}>
                      <View
                        ref={(node) => {
                          subsectionHeaderRefs.current.filters = node;
                        }}
                        style={[styles.nestedAccordionHeader, { backgroundColor: mainColor.mainColor }]}>
                        <ThemedText
                          type="smallBold"
                          style={[styles.nestedAccordionTitle, { color: matchingCard.artistText }]}>
                          {help.sections.searchForNotes.subsections.filters.title}
                        </ThemedText>
                        <Ionicons
                          name={subsectionOpen.filters ? 'chevron-down' : 'chevron-forward'}
                          size={18}
                          color={matchingCard.artistText}
                          accessibilityElementsHidden
                          importantForAccessibility="no-hide-descendants"
                        />
                      </View>
                    </Pressable>
                    {subsectionOpen.filters ? (
                      <View style={[styles.nestedAccordionBody, styles.filtersSubsectionBody, { backgroundColor: nestedAccordionBodyBg }]}>
                        <HelpRichBody
                          paragraphs={help.sections.searchForNotes.subsections.filters.introParagraphs}
                          color={recentCaptionColor}
                          introStyle={styles.sectionIntro}
                          paragraphStyle={styles.filtersAlignedText}
                        />
                        {searchTagGroups.map((group) => (
                          <FilterTableSection
                            key={group.category}
                            category={group.category}
                            fields={group.fields}
                            aliasMap={aliasMap}
                            fieldLabels={help.fieldLabels}
                            tableHeaders={help.filterTableHeaders}
                            isDark={isDark}
                            labelColor={recentCard.valueText}
                            captionColor={recentCaptionColor}
                            intro={group.intro}
                            introAfterTable={group.introAfterTable}
                            footnoteColor={recentCaptionColor}
                            tableBorderColor={filterTableBorderColor}
                          />
                        ))}
                      </View>
                    ) : null}
                  </View>
                </View>

                <View style={[styles.nestedAccordion, { borderColor: mainColor.mainColorBorder }]}>
                  <Pressable
                    onPress={() => toggleSubsection('examples')}
                    accessibilityRole="button"
                    accessibilityState={{ expanded: subsectionOpen.examples }}
                    accessibilityLabel={help.accessibility.examples}>
                    <View
                      ref={(node) => {
                        subsectionHeaderRefs.current.examples = node;
                      }}
                      style={[styles.nestedAccordionHeader, { backgroundColor: mainColor.mainColor }]}>
                      <ThemedText
                        type="smallBold"
                        style={[styles.nestedAccordionTitle, { color: matchingCard.artistText }]}>
                        {help.sections.searchForNotes.subsections.examples.title}
                      </ThemedText>
                      <Ionicons
                        name={subsectionOpen.examples ? 'chevron-down' : 'chevron-forward'}
                        size={18}
                        color={matchingCard.artistText}
                        accessibilityElementsHidden
                        importantForAccessibility="no-hide-descendants"
                      />
                    </View>
                  </Pressable>
                  {subsectionOpen.examples ? (
                    <View style={[styles.nestedAccordionBody, styles.searchHelpSubsectionBody, { backgroundColor: nestedAccordionBodyBg }]}>
                      {help.exampleQueries.map((ex, index) => (
                        <View
                          key={ex.title}
                          style={[
                            styles.exampleBlock,
                            index < help.exampleQueries.length - 1
                              ? { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: mainColor.mainColorBorder }
                              : null,
                          ]}>
                          <ThemedText type="smallBold" style={{ color: mainColor.mainColor }}>
                            {ex.title}
                          </ThemedText>
                          {ex.kind === 'operators' ? (
                            <>
                              <ThemedText
                                type="small"
                                style={[styles.exampleFilterKind, { color: recentCaptionColor }]}>
                                {ex.operatorLabel}
                              </ThemedText>
                              <ThemedText
                                type="small"
                                style={[styles.monoLine, { color: recentCard.valueText }]}
                                selectable>
                                {ex.query}
                              </ThemedText>
                            </>
                          ) : (
                            <>
                              <ThemedText
                                type="small"
                                style={[styles.exampleFilterKind, { color: recentCaptionColor }]}>
                                {help.examples.shortFilter}
                              </ThemedText>
                              <ThemedText
                                type="small"
                                style={[styles.monoLine, { color: recentCard.valueText }]}
                                selectable>
                                {ex.queryShort}
                              </ThemedText>
                              <ThemedText
                                type="small"
                                style={[
                                  styles.exampleFilterKind,
                                  styles.exampleFilterKindSpaced,
                                  { color: recentCaptionColor },
                                ]}>
                                {help.examples.longFilter}
                              </ThemedText>
                              <ThemedText
                                type="small"
                                style={[styles.monoLine, { color: recentCard.valueText }]}
                                selectable>
                                {ex.queryLong}
                              </ThemedText>
                            </>
                          )}
                          <ThemedText type="small" style={[styles.exampleNote, { color: recentCaptionColor }]}>
                            {ex.note}
                          </ThemedText>
                        </View>
                      ))}
                    </View>
                  ) : null}
                </View>

                <View style={[styles.nestedAccordion, { borderColor: mainColor.mainColorBorder }]}>
                  <Pressable
                    onPress={() => toggleSubsection('troubleshooting')}
                    accessibilityRole="button"
                    accessibilityState={{ expanded: subsectionOpen.troubleshooting }}
                    accessibilityLabel={help.accessibility.troubleshooting}>
                    <View
                      ref={(node) => {
                        subsectionHeaderRefs.current.troubleshooting = node;
                      }}
                      style={[styles.nestedAccordionHeader, { backgroundColor: mainColor.mainColor }]}>
                      <ThemedText
                        type="smallBold"
                        style={[styles.nestedAccordionTitle, { color: matchingCard.artistText }]}>
                        {help.sections.searchForNotes.subsections.troubleshooting.title}
                      </ThemedText>
                      <Ionicons
                        name={subsectionOpen.troubleshooting ? 'chevron-down' : 'chevron-forward'}
                        size={18}
                        color={matchingCard.artistText}
                        accessibilityElementsHidden
                        importantForAccessibility="no-hide-descendants"
                      />
                    </View>
                  </Pressable>
                  {subsectionOpen.troubleshooting ? (
                    <View style={[styles.nestedAccordionBody, styles.searchHelpSubsectionBody, { backgroundColor: nestedAccordionBodyBg }]}>
                      <HelpBulletList
                        bullets={help.sections.searchForNotes.subsections.troubleshooting.bullets}
                        leadColor={recentCard.valueText}
                        bodyColor={recentCaptionColor}
                        iconColor={mainColor.mainColor}
                        panelBackgroundColor={nestedAccordionBodyBg}
                      />
                    </View>
                  ) : null}
                </View>
              </View>
            ) : null}
          </ThemedView>

          <ThemedView
            type="backgroundElement"
            style={[styles.sectionCard, { borderColor: matchingCard.band, backgroundColor: matchingCard.background }]}>
            <Pressable
              onPress={toggleBackupTransfer}
              accessibilityRole="button"
              accessibilityState={{ expanded: backupTransferExpanded }}
              accessibilityLabel={help.accessibility.backupTransferHelp}>
              <View
                ref={backupTransferHeaderRef}
                style={[styles.accordionParentHeader, { backgroundColor: matchingCard.band }]}>
                <ThemedText
                  type="smallBold"
                  style={[styles.parentBlockTitle, { color: matchingCard.artistText }]}>
                  {help.sections.backupTransfer.title}
                </ThemedText>
                <Ionicons
                  name={backupTransferExpanded ? 'chevron-down' : 'chevron-forward'}
                  size={20}
                  color={matchingCard.artistText}
                  accessibilityElementsHidden
                  importantForAccessibility="no-hide-descendants"
                />
              </View>
            </Pressable>
            {backupTransferExpanded ? (
              <View style={[styles.searchHelpInner, { backgroundColor: matchingCard.background }]}>
                <HelpRichBody
                  paragraphs={help.sections.backupTransfer.intro}
                  color={matchingCard.captionText}
                  introStyle={styles.searchHelpIntro}
                />
                {BACKUP_TRANSFER_SUBSECTION_ORDER.map((key) => {
                  const isOpen = backupTransferSubsectionOpen[key];
                  const subsection = help.sections.backupTransfer.subsections[key];
                  return (
                    <View
                      key={key}
                      style={[styles.nestedAccordion, { borderColor: mainColor.mainColorBorder }]}>
                      <Pressable
                        onPress={() => toggleBackupTransferSubsection(key)}
                        accessibilityRole="button"
                        accessibilityState={{ expanded: isOpen }}
                        accessibilityLabel={help.accessibility[BACKUP_TRANSFER_SUBSECTION_A11Y[key]]}>
                        <View
                          ref={(node) => {
                            backupTransferSubsectionHeaderRefs.current[key] = node;
                          }}
                          style={[styles.nestedAccordionHeader, { backgroundColor: mainColor.mainColor }]}>
                          <ThemedText
                            type="smallBold"
                            style={[styles.nestedAccordionTitle, { color: matchingCard.artistText }]}>
                            {subsection.title}
                          </ThemedText>
                          <Ionicons
                            name={isOpen ? 'chevron-down' : 'chevron-forward'}
                            size={18}
                            color={matchingCard.artistText}
                            accessibilityElementsHidden
                            importantForAccessibility="no-hide-descendants"
                          />
                        </View>
                      </Pressable>
                      {isOpen ? (
                        <View
                          style={[
                            styles.nestedAccordionBody,
                            styles.searchHelpSubsectionBody,
                            { backgroundColor: nestedAccordionBodyBg },
                          ]}>
                          <HelpRichBody paragraphs={subsection.paragraphs} color={recentCaptionColor} />
                        </View>
                      ) : null}
                    </View>
                  );
                })}
              </View>
            ) : null}
          </ThemedView>

          <ThemedView
            type="backgroundElement"
            style={[styles.sectionCard, { borderColor: matchingCard.band, backgroundColor: matchingCard.background }]}>
            <Pressable
              onPress={toggleNavigation}
              accessibilityRole="button"
              accessibilityState={{ expanded: navigationExpanded }}
              accessibilityLabel={help.accessibility.navigationHelp}>
              <View
                ref={navigationHeaderRef}
                style={[styles.accordionParentHeader, { backgroundColor: matchingCard.band }]}>
                <ThemedText
                  type="smallBold"
                  style={[styles.parentBlockTitle, { color: matchingCard.artistText }]}>
                  {help.sections.navigation.title}
                </ThemedText>
                <Ionicons
                  name={navigationExpanded ? 'chevron-down' : 'chevron-forward'}
                  size={20}
                  color={matchingCard.artistText}
                  accessibilityElementsHidden
                  importantForAccessibility="no-hide-descendants"
                />
              </View>
            </Pressable>
            {navigationExpanded ? (
              <View style={[styles.searchHelpInner, { backgroundColor: matchingCard.background }]}>
                <HelpRichBody
                  paragraphs={help.sections.navigation.intro}
                  color={matchingCard.captionText}
                  introStyle={styles.searchHelpIntro}
                />
                {NAVIGATION_SUBSECTION_ORDER.map((key) => {
                  const subsection = help.sections.navigation.subsections[key];
                  const isOpen = navigationSubsectionOpen[key];
                  return (
                    <View
                      key={key}
                      style={[styles.nestedAccordion, { borderColor: mainColor.mainColorBorder }]}>
                      <Pressable
                        onPress={() => toggleNavigationSubsection(key)}
                        accessibilityRole="button"
                        accessibilityState={{ expanded: isOpen }}
                        accessibilityLabel={help.accessibility[NAVIGATION_SUBSECTION_A11Y[key]]}>
                        <View
                          ref={(node) => {
                            navigationSubsectionHeaderRefs.current[key] = node;
                          }}
                          style={[styles.nestedAccordionHeader, { backgroundColor: mainColor.mainColor }]}>
                          <ThemedText
                            type="smallBold"
                            style={[styles.nestedAccordionTitle, { color: matchingCard.artistText }]}>
                            {subsection.title}
                          </ThemedText>
                          <Ionicons
                            name={isOpen ? 'chevron-down' : 'chevron-forward'}
                            size={18}
                            color={matchingCard.artistText}
                            accessibilityElementsHidden
                            importantForAccessibility="no-hide-descendants"
                          />
                        </View>
                      </Pressable>
                      {isOpen ? (
                        <View
                          style={[
                            styles.nestedAccordionBody,
                            styles.searchHelpSubsectionBody,
                            { backgroundColor: nestedAccordionBodyBg },
                          ]}>
                          {subsection.intro ? (
                            <HelpRichBody
                              paragraphs={subsection.intro}
                              color={recentCaptionColor}
                              introStyle={styles.searchHelpIntro}
                            />
                          ) : null}
                          <HelpBulletList
                            bullets={subsection.bullets}
                            leadColor={recentCard.valueText}
                            bodyColor={recentCaptionColor}
                            iconColor={mainColor.mainColor}
                            panelBackgroundColor={nestedAccordionBodyBg}
                          />
                        </View>
                      ) : null}
                    </View>
                  );
                })}
              </View>
            ) : null}
          </ThemedView>

          <ThemedView
            type="backgroundElement"
            style={[styles.sectionCard, { borderColor: matchingCard.band, backgroundColor: matchingCard.background }]}>
            <Pressable
              onPress={toggleUserInterface}
              accessibilityRole="button"
              accessibilityState={{ expanded: userInterfaceExpanded }}
              accessibilityLabel={help.accessibility.userInterfaceHelp}>
              <View
                ref={userInterfaceHeaderRef}
                style={[styles.accordionParentHeader, { backgroundColor: matchingCard.band }]}>
                <ThemedText
                  type="smallBold"
                  style={[styles.parentBlockTitle, { color: matchingCard.artistText }]}>
                  {help.sections.userInterface.title}
                </ThemedText>
                <Ionicons
                  name={userInterfaceExpanded ? 'chevron-down' : 'chevron-forward'}
                  size={20}
                  color={matchingCard.artistText}
                  accessibilityElementsHidden
                  importantForAccessibility="no-hide-descendants"
                />
              </View>
            </Pressable>
            {userInterfaceExpanded ? (
              <View style={[styles.searchHelpInner, { backgroundColor: matchingCard.background }]}>
                <HelpRichBody
                  paragraphs={help.sections.userInterface.intro}
                  color={matchingCard.captionText}
                  introStyle={styles.searchHelpIntro}
                />
                {USER_INTERFACE_SUBSECTION_ORDER.map((key) => {
                  const isOpen = userInterfaceSubsectionOpen[key];
                  const subsection = help.sections.userInterface.subsections[key];
                  return (
                    <View
                      key={key}
                      style={[styles.nestedAccordion, { borderColor: mainColor.mainColorBorder }]}>
                      <Pressable
                        onPress={() => toggleUserInterfaceSubsection(key)}
                        accessibilityRole="button"
                        accessibilityState={{ expanded: isOpen }}
                        accessibilityLabel={help.accessibility[USER_INTERFACE_SUBSECTION_A11Y[key]]}>
                        <View
                          ref={(node) => {
                            userInterfaceSubsectionHeaderRefs.current[key] = node;
                          }}
                          style={[styles.nestedAccordionHeader, { backgroundColor: mainColor.mainColor }]}>
                          <ThemedText
                            type="smallBold"
                            style={[styles.nestedAccordionTitle, { color: matchingCard.artistText }]}>
                            {subsection.title}
                          </ThemedText>
                          <Ionicons
                            name={isOpen ? 'chevron-down' : 'chevron-forward'}
                            size={18}
                            color={matchingCard.artistText}
                            accessibilityElementsHidden
                            importantForAccessibility="no-hide-descendants"
                          />
                        </View>
                      </Pressable>
                      {isOpen ? (
                        <View
                          style={[
                            styles.nestedAccordionBody,
                            styles.searchHelpSubsectionBody,
                            { backgroundColor: nestedAccordionBodyBg },
                          ]}>
                          {subsection.intro ? (
                            <HelpRichBody
                              paragraphs={subsection.intro}
                              color={recentCaptionColor}
                              introStyle={styles.searchHelpIntro}
                            />
                          ) : null}
                          <HelpBulletList
                            bullets={subsection.bullets}
                            leadColor={recentCard.valueText}
                            bodyColor={recentCaptionColor}
                            iconColor={mainColor.mainColor}
                            panelBackgroundColor={nestedAccordionBodyBg}
                          />
                        </View>
                      ) : null}
                    </View>
                  );
                })}
              </View>
            ) : null}
          </ThemedView>

        </View>
      </ThemedView>
    </ScreenScrollLayout>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
  },
  container: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'stretch',
  },
  headerBackPressed: {
    opacity: 0.85,
  },
  content: {
    width: '100%',
    maxWidth: 480,
    gap: Spacing.three,
    alignSelf: 'center',
    paddingHorizontal: Spacing.three,
    marginTop: Spacing.three,
  },
  sectionCard: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: UIColors.input.borderLight,
    overflow: 'hidden',
  },
  sectionTitleBar: {
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
  },
  parentBlockTitle: {
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    fontWeight: '700',
  },
  accordionParentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one + 2,
    gap: Spacing.one,
  },
  searchHelpInner: {
    paddingHorizontal: Spacing.two,
    paddingTop: Spacing.two,
    paddingBottom: Spacing.two,
    gap: Spacing.two,
  },
  searchHelpIntro: {
    marginBottom: Spacing.half,
  },
  nestedAccordion: {
    borderRadius: 10,
    borderWidth: 1,
    overflow: 'hidden',
  },
  nestedAccordionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
    gap: Spacing.one,
  },
  nestedAccordionTitle: {
    flex: 1,
  },
  nestedAccordionBody: {
    paddingHorizontal: Spacing.two,
    paddingBottom: Spacing.two,
    paddingTop: Spacing.one,
    gap: Spacing.two,
    backgroundColor: 'transparent',
  },
  searchHelpSubsectionBody: {
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.two,
    paddingBottom: Spacing.two + Spacing.half,
  },
  /** Horizontal inset matches Δ/2 (same as searchHelpInner gutter vs nested accordions). */
  filtersSubsectionBody: {
    paddingHorizontal: Spacing.two,
    paddingTop: Spacing.two,
    paddingBottom: Spacing.two + Spacing.half,
  },
  filtersAlignedText: {
    paddingLeft: FILTER_TABLE_TEXT_INSET,
  },
  filtersAnchor: {
    width: '100%',
  },
  sectionBody: {
    paddingHorizontal: Spacing.two,
    paddingBottom: Spacing.two,
    paddingTop: Spacing.two,
    gap: Spacing.two,
  },
  sectionIntro: {
    marginBottom: Spacing.one,
  },
  bulletLeadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.one,
    marginTop: Spacing.one,
  },
  bulletLead: {
    flexShrink: 1,
  },
  bulletBody: {
    marginTop: Spacing.half,
    marginLeft: Spacing.one,
  },
  /** Same scale as table body (`type="small"` / `smallBold`); width-independent. */
  filterTableHeaderLabel: {
    flexShrink: 0,
  },
  filterGroup: {
    gap: 0,
    marginTop: Spacing.two,
  },
  filterTableTab: {
    alignSelf: 'flex-start',
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
    justifyContent: 'center',
  },
  filterTableTabTitle: {
    color: UIColors.neutral.white,
    textTransform: 'uppercase',
    fontSize: 12,
    fontWeight: '700',
    ...Platform.select({
      android: { includeFontPadding: false, textAlignVertical: 'center' as const },
      default: {},
    }),
  },
  filterTableFootnote: {
    marginTop: Spacing.one,
  },
  filterTableHeaderRow: {
    borderTopRightRadius: 8,
  },
  filterTableBody: {
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
  },
  filterTableBodyClip: {
    overflow: 'hidden',
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
  },
  filterTableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.one,
    paddingHorizontal: FILTER_TABLE_ROW_PADDING,
    gap: Spacing.one,
  },
  filterTableHeaderFilterCol: {
    flex: 1,
    flexShrink: 1,
    minWidth: 0,
    justifyContent: 'center',
  },
  filterTableFilterCell: {
    flex: 1,
    flexShrink: 1,
    minWidth: 0,
    textAlign: 'left',
  },
  filterTableShortAliasCol: {
    width: 48,
    flexShrink: 0,
    alignItems: 'flex-start',
  },
  filterTableLongAliasCol: {
    width: 88,
    flexShrink: 0,
    alignItems: 'flex-start',
  },
  filterTableAliasText: {
    textAlign: 'left',
    alignSelf: 'flex-start',
    flexShrink: 0,
  },
  monoLine: {
    fontFamily: Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' }),
    fontSize: 12,
  },
  exampleBlock: {
    gap: Spacing.half,
    paddingBottom: Spacing.two,
  },
  exampleFilterKind: {
    marginTop: Spacing.half,
  },
  exampleFilterKindSpaced: {
    marginTop: Spacing.one + Spacing.half,
  },
  exampleNote: {
    marginTop: Spacing.half,
  },
});
