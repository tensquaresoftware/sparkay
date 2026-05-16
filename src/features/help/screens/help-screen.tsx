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

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { resolveHelpBackHref } from '@/features/help/constants/help-navigation';
import { SEARCH_HELP_TAG_GROUPS } from '@/features/search/constants/search-help-tag-groups';
import { getSearchTagAliasesByField, type SearchTagField } from '@/features/search/services/query-parser';
import { BottomTabInset, Colors, Spacing, UIColors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useMainColor, useMatchingNoteCardColors } from '@/hooks/use-main-color';
import { useTheme } from '@/hooks/use-theme';
import { SystemChevronDisc } from '@/features/tools/components/system-chevron-disc';
import { getHeaderBarShadowStyle } from '@/shared/styles/header-bar-shadow';

const SEARCH_SECTION_ID = 'search-reference';

/** Gap between sticky Help header and a scrolled-to subsection title bar. */
const SUBSECTION_SCROLL_TOP_GAP = Spacing.two;

type HelpScrollTarget =
  | { kind: 'aboutSparkae' }
  | { kind: 'searchHelp' }
  | { kind: 'captureHelp' }
  | { kind: 'backupTransfer' }
  | { kind: 'subsection'; key: SearchSubsectionKey }
  | { kind: 'captureSubsection'; key: CaptureSubsectionKey };

/** Matches table row inner padding so copy lines up with the FILTER column. */
const FILTER_TABLE_ROW_PADDING = Spacing.one + 2;
const FILTER_TABLE_TEXT_INSET = FILTER_TABLE_ROW_PADDING + 1;

type SearchSubsectionKey = 'operators' | 'filters' | 'examples' | 'troubleshooting';

type CaptureSubsectionKey =
  | 'requiredFields'
  | 'optionalDetails'
  | 'editMode'
  | 'tips';

const FIELD_LABELS: Record<SearchTagField, string> = {
  noteYear: 'Year',
  noteMonth: 'Month',
  noteDate: 'Full date',
  noteDay: 'Day of month',
  artist: 'Artist',
  album: 'Album',
  title: 'Title',
  genre: 'Genre',
  description: 'Description',
  startTime: 'Start time',
  endTime: 'End time',
  trackNumber: 'Track #',
  duration: 'Duration',
  tempo: 'Tempo',
  label: 'Label',
  releaseYear: 'Year',
  isCompilation: 'Compilation',
  isMix: 'Mix',
  comments: 'Comments',
};

type HelpExampleQuery =
  | {
      title: string;
      note: string;
      kind: 'operators';
      operatorLabel: string;
      query: string;
    }
  | {
      title: string;
      note: string;
      kind: 'filters';
      queryShort: string;
      queryLong: string;
    };

const EXAMPLE_QUERIES: readonly HelpExampleQuery[] = [
  {
    kind: 'operators',
    title: 'Optional keywords (OR)',
    operatorLabel: 'Natural keyword search',
    query: 'vinyl sampling',
    note: 'Each word is an option: a note appears in the results if any of these terms is found in searchable text. Use +vinyl +sampling when every term must match.',
  },
  {
    kind: 'operators',
    title: 'Required and excluded keywords',
    operatorLabel: 'Inclusion & exclusion operators',
    query: '+guitar -drum',
    note: 'Matches notes that must include “guitar” and must not include “drum”. Other words are optional (OR-style).',
  },
  {
    kind: 'filters',
    title: 'Artist contains text',
    queryShort: 'ar:goldie',
    queryLong: 'artist:goldie',
    note: 'Matches notes whose artist normalizes to contain “goldie”.',
  },
  {
    kind: 'filters',
    title: 'Quoted multi-word value',
    queryShort: 'ar:"aes dana"',
    queryLong: 'artist:"aes dana"',
    note: 'Matches notes whose artist is the full phrase “aes dana”; spaces inside quotes stay in the value. Accent marks are folded when matching.',
  },
  {
    kind: 'filters',
    title: 'Exclude a filter',
    queryShort: '-g:metal',
    queryLong: '-genre:metal',
    note: 'Excludes notes that match this structured filter (genre contains “metal”). This is not the same as −metal, which searches for the word “metal” anywhere in searchable text.',
  },
  {
    kind: 'filters',
    title: 'Combine filters and keywords',
    queryShort: 'ny:2024 g:jazz live',
    queryLong: 'noteyear:2024 genre:jazz live',
    note: 'Note created on 2024, genre jazz, and the word “live” as an optional term.',
  },
  {
    kind: 'filters',
    title: 'Operators, keywords, and filters',
    queryShort: '+chorus +pad -sidechain g:ambient c:n m:y',
    queryLong: '+chorus +pad -sidechain genre:ambient compilation:no mix:yes',
    note: 'Must include “chorus” and “pad”, must not include “sidechain”, genre ambient, non-compilation releases (c:n / compilation:no), and mix tracks (m:y / mix:yes). Short booleans use y or n; long booleans use yes or no.',
  },
];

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
            Filter
          </ThemedText>
        </View>
        <View style={styles.filterTableShortAliasCol}>
          <ThemedText
            type="small"
            allowFontScaling={false}
            maxFontSizeMultiplier={1}
            style={[styles.filterTableHeaderLabel, { color: headerText }]}>
            Short
          </ThemedText>
        </View>
        <View style={styles.filterTableLongAliasCol}>
          <ThemedText
            type="small"
            allowFontScaling={false}
            maxFontSizeMultiplier={1}
            style={[styles.filterTableHeaderLabel, { color: headerText }]}>
            Long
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
              {FIELD_LABELS[field]}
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

function parseRouteParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function AboutSparkaeBody({ captionColor }: { captionColor: string }) {
  const emphasis = (text: string) => (
    <ThemedText type="smallBold" style={{ color: captionColor }}>
      {text}
    </ThemedText>
  );

  return (
    <>
      <ThemedText type="small" style={{ color: captionColor }}>
        {emphasis('Sparkae')} helps music producers, sound professionals, and curious listeners keep{' '}
        {emphasis('musical creativity')} within reach.
      </ThemedText>
      <ThemedText type="small" style={{ color: captionColor }}>
        Turn sparks of inspiration — Tracks, Gigs, References, etc. — into {emphasis('structured text notes')}: each one
        can describe a{' '}
        {emphasis('musical event')} that matters to you in {emphasis('plain language')}, plus free comments for anything
        else on your mind.
      </ThemedText>
      <ThemedText type="small" style={{ color: captionColor }}>
        When you need to act on a feeling or a direction, {emphasis('structured search and filters')} bring the right
        notes back fast. Re-reading those notes can reignite your creative momentum.
      </ThemedText>
    </>
  );
}

function CaptureHelpRequiredFieldsBody({ bodyColor }: { bodyColor: string }) {
  const sectionLabel = (text: string) => (
    <ThemedText type="smallBold" style={{ color: bodyColor }}>
      {text}
    </ThemedText>
  );

  return (
    <>
      <ThemedText type="small" style={{ color: bodyColor }}>
        {sectionLabel('TRACK INFO')} — Artist, Album, Title, and Genre are all required.
      </ThemedText>
      <ThemedText type="small" style={{ color: bodyColor }}>
        {sectionLabel('MUSICAL EVENT')} — Description is required and is the heart of the note: describe the
        musical moment in your own words. Start Time and End Time are required too (mm:ss or hh:mm:ss format; end
        time must be after start time).
      </ThemedText>
      <ThemedText type="small" style={{ color: bodyColor }}>
        Tap the{' '}
        <ThemedText type="smallBold" style={{ color: bodyColor }}>
          Save button
        </ThemedText>{' '}
        to validate your note. Errors show under the field. The Save button stays inactive until every required value is
        valid.
      </ThemedText>
    </>
  );
}

function CaptureHelpOptionalDetailsBody({ bodyColor }: { bodyColor: string }) {
  const sectionLabel = (text: string) => (
    <ThemedText type="smallBold" style={{ color: bodyColor }}>
      {text}
    </ThemedText>
  );

  return (
    <>
      <ThemedText type="small" style={{ color: bodyColor }}>
        Open {sectionLabel('OPTIONAL DETAILS')} for track number, duration, tempo (BPM), label, year,
        compilation/mix flags, and comments. None of these block saving.
      </ThemedText>
      <ThemedText type="small" style={{ color: bodyColor }}>
        Comments is for extra context (gear, session notes, reminders) — not the musical event itself.
      </ThemedText>
      <ThemedText type="small" style={{ color: bodyColor }}>
        If the first save was rushed, you can open the note again later and fill in{' '}
        <ThemedText type="smallBold" style={{ color: bodyColor }}>
          optional details
        </ThemedText>{' '}
        when you have more time.
      </ThemedText>
    </>
  );
}

function CaptureHelpEditNoteBody({ bodyColor }: { bodyColor: string }) {
  const emphasis = (text: string) => (
    <ThemedText type="smallBold" style={{ color: bodyColor }}>
      {text}
    </ThemedText>
  );

  return (
    <>
      <ThemedText type="small" style={{ color: bodyColor }}>
        You do not need to finish a note in one sitting. When time is tight, save with the {emphasis('required fields')}{' '}
        and the {emphasis('musical event description')} — that is already the essence of the note.
      </ThemedText>
      <ThemedText type="small" style={{ color: bodyColor }}>
        Later, open the same note from Home, Search, or Note detail, tap the {emphasis('Edit button')} at the bottom of
        the screen, and on the {emphasis('Edit Note')} screen add {emphasis('optional details')} or refine what you wrote.
      </ThemedText>
      <ThemedText type="small" style={{ color: bodyColor }}>
        Because {emphasis('Sparkae')} lives on your phone, a {emphasis('quick capture')} on the move — even a couple of
        minutes on a commute with headphones — is enough to hold the idea. A {emphasis('calmer moment')} is the right time
        to {emphasis('complete and polish')} the note.
      </ThemedText>
    </>
  );
}

function CaptureHelpTipsBody({ bodyColor }: { bodyColor: string }) {
  const emphasis = (text: string) => (
    <ThemedText type="smallBold" style={{ color: bodyColor }}>
      {text}
    </ThemedText>
  );

  return (
    <>
      <ThemedText type="small" style={{ color: bodyColor }}>
        {emphasis('Autocompletion')} suggests values for artist, album, title, genre, and label based on notes you
        have already saved.
      </ThemedText>
      <ThemedText type="small" style={{ color: bodyColor }}>
        {emphasis('Sparkae')} remains fully operational without network or Wi‑Fi. You can {emphasis('capture')} and save
        notes {emphasis('locally')} on your smartphone.
      </ThemedText>
      <ThemedText type="small" style={{ color: bodyColor }}>
        Use the {emphasis('Help')} icon in the {emphasis('Capture')} header to reopen this section anytime.
      </ThemedText>
    </>
  );
}

function BackupTransferHelpBody({ captionColor }: { captionColor: string }) {
  const emphasis = (text: string) => (
    <ThemedText type="smallBold" style={{ color: captionColor }}>
      {text}
    </ThemedText>
  );

  return (
    <>
      <ThemedText type="small" style={{ color: captionColor }}>
        Your notes are stored {emphasis('locally')} on your smartphone. {emphasis('Export CSV')} and{' '}
        {emphasis('Import CSV')} on the {emphasis('System > Database')} page let you back up, move, or share your library as a
        file.
      </ThemedText>
      <ThemedText type="small" style={{ color: captionColor }}>
        Use {emphasis('Export CSV')} to save all notes to a file you can archive, send to another device, or share with
        another Sparkae user.
      </ThemedText>
      <ThemedText type="small" style={{ color: captionColor }}>
        Use {emphasis('Import CSV')} to load notes from a file — for example after switching phones or receiving a library
        from someone else. The file must match Sparkae{"'"}s CSV format; invalid rows are rejected and nothing is
        written until validation passes.
      </ThemedText>
    </>
  );
}

function CaptureHelpIntro({ captionColor }: { captionColor: string }) {
  const emphasis = (text: string) => (
    <ThemedText type="smallBold" style={{ color: captionColor }}>
      {text}
    </ThemedText>
  );

  return (
    <>
      <ThemedText type="small" style={[styles.searchHelpIntro, { color: captionColor }]}>
        {emphasis('Capture')} turns a {emphasis('musical event')} that caught your attention into a{' '}
        {emphasis('structured text note')}: a sound, a mood, a musical phrase, or a technique you noticed in a
        track and would like to draw on for inspiration in a future studio session.
      </ThemedText>
      <ThemedText type="small" style={{ color: captionColor }}>
        Describe it in {emphasis('natural language')}, using your own musical or technical vocabulary, and enrich
        your notes over time.
      </ThemedText>
      <ThemedText type="small" style={{ color: captionColor }}>
        When you start a studio session — with a vague idea, a rough draft of a project, or simply the desire to
        program a rhythm or a synth preset — {emphasis('Search in Sparkae')} brings up your previous notes using a
        few relevant keywords, sparking your creativity.
      </ThemedText>
    </>
  );
}

export function HelpScreen() {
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
  const aboutSparkaeHeaderRef = useRef<View>(null);
  const searchHelpHeaderRef = useRef<View>(null);
  const captureHelpHeaderRef = useRef<View>(null);
  const backupTransferHeaderRef = useRef<View>(null);
  const subsectionHeaderRefs = useRef<Partial<Record<SearchSubsectionKey, View | null>>>({});
  const captureSubsectionHeaderRefs = useRef<Partial<Record<CaptureSubsectionKey, View | null>>>({});
  const pendingScrollTargetRef = useRef<HelpScrollTarget | null>(null);
  const searchHelpExpandedRef = useRef(false);
  const captureExpandedRef = useRef(false);
  const backupTransferExpandedRef = useRef(false);
  const subsectionOpenRef = useRef(ALL_SUBSECTIONS_COLLAPSED);
  const captureSubsectionOpenRef = useRef(ALL_CAPTURE_SUBSECTIONS_COLLAPSED);
  const [aboutSparkaeExpanded, setAboutSparkaeExpanded] = useState(true);
  const [searchHelpExpanded, setSearchHelpExpanded] = useState(false);
  const [captureExpanded, setCaptureExpanded] = useState(false);
  const [backupTransferExpanded, setBackupTransferExpanded] = useState(false);
  const [subsectionOpen, setSubsectionOpen] = useState(ALL_SUBSECTIONS_COLLAPSED);
  const [captureSubsectionOpen, setCaptureSubsectionOpen] = useState(ALL_CAPTURE_SUBSECTIONS_COLLAPSED);
  searchHelpExpandedRef.current = searchHelpExpanded;
  captureExpandedRef.current = captureExpanded;
  backupTransferExpandedRef.current = backupTransferExpanded;
  subsectionOpenRef.current = subsectionOpen;
  captureSubsectionOpenRef.current = captureSubsectionOpen;

  const aliasMap = getSearchTagAliasesByField();

  const syncAccordionStateFromRoute = useCallback(() => {
    if (section === 'search') {
      setAboutSparkaeExpanded(false);
      setSearchHelpExpanded(true);
      setCaptureExpanded(false);
      setBackupTransferExpanded(false);
      setSubsectionOpen({ ...ALL_SUBSECTIONS_COLLAPSED });
      setCaptureSubsectionOpen({ ...ALL_CAPTURE_SUBSECTIONS_COLLAPSED });
      pendingScrollTargetRef.current = { kind: 'searchHelp' };
      return;
    }
    if (section === 'capture') {
      setAboutSparkaeExpanded(false);
      setSearchHelpExpanded(false);
      setCaptureExpanded(true);
      setBackupTransferExpanded(false);
      setSubsectionOpen({ ...ALL_SUBSECTIONS_COLLAPSED });
      setCaptureSubsectionOpen({ ...ALL_CAPTURE_SUBSECTIONS_COLLAPSED });
      pendingScrollTargetRef.current = { kind: 'captureHelp' };
      return;
    }
    if (section === 'backup') {
      setAboutSparkaeExpanded(false);
      setSearchHelpExpanded(false);
      setCaptureExpanded(false);
      setBackupTransferExpanded(true);
      setSubsectionOpen({ ...ALL_SUBSECTIONS_COLLAPSED });
      setCaptureSubsectionOpen({ ...ALL_CAPTURE_SUBSECTIONS_COLLAPSED });
      pendingScrollTargetRef.current = { kind: 'backupTransfer' };
      return;
    }
    if (section === 'about') {
      setAboutSparkaeExpanded(true);
      setSearchHelpExpanded(false);
      setCaptureExpanded(false);
      setBackupTransferExpanded(false);
      setSubsectionOpen({ ...ALL_SUBSECTIONS_COLLAPSED });
      setCaptureSubsectionOpen({ ...ALL_CAPTURE_SUBSECTIONS_COLLAPSED });
      pendingScrollTargetRef.current = { kind: 'aboutSparkae' };
      return;
    }
    setAboutSparkaeExpanded(true);
    setSearchHelpExpanded(false);
    setCaptureExpanded(false);
    setBackupTransferExpanded(false);
    setSubsectionOpen({ ...ALL_SUBSECTIONS_COLLAPSED });
    setCaptureSubsectionOpen({ ...ALL_CAPTURE_SUBSECTIONS_COLLAPSED });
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
      pending.kind === 'aboutSparkae'
        ? aboutSparkaeExpanded
        : pending.kind === 'searchHelp'
          ? searchHelpExpanded
          : pending.kind === 'captureHelp'
            ? captureExpanded
            : pending.kind === 'backupTransfer'
              ? backupTransferExpanded
              : pending.kind === 'captureSubsection'
              ? captureExpanded && captureSubsectionOpen[pending.key]
              : subsectionOpen[pending.key];
    if (!isReady) {
      return;
    }

    pendingScrollTargetRef.current = null;
    const target =
      pending.kind === 'aboutSparkae'
        ? aboutSparkaeHeaderRef.current
        : pending.kind === 'searchHelp'
          ? searchHelpHeaderRef.current
          : pending.kind === 'captureHelp'
            ? captureHelpHeaderRef.current
            : pending.kind === 'backupTransfer'
              ? backupTransferHeaderRef.current
              : pending.kind === 'captureSubsection'
              ? (captureSubsectionHeaderRefs.current[pending.key] ?? null)
              : (subsectionHeaderRefs.current[pending.key] ?? null);
    scrollContentChildBelowHeader(target);
  }, [
    aboutSparkaeExpanded,
    searchHelpExpanded,
    captureExpanded,
    backupTransferExpanded,
    captureSubsectionOpen,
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
    aboutSparkaeExpanded,
    searchHelpExpanded,
    captureExpanded,
    backupTransferExpanded,
    captureSubsectionOpen,
    subsectionOpen,
    runPendingHelpScroll,
  ]);

  const toggleAboutSparkae = useCallback(() => {
    runAccordionLayoutAnimation();
    setAboutSparkaeExpanded((wasOpen) => {
      const willOpen = !wasOpen;
      if (willOpen) {
        setSearchHelpExpanded(false);
        setCaptureExpanded(false);
        setBackupTransferExpanded(false);
      }
      return willOpen;
    });
  }, []);

  const toggleSearchHelp = useCallback(() => {
    runAccordionLayoutAnimation();
    const opening = !searchHelpExpandedRef.current;
    setSearchHelpExpanded((wasOpen) => {
      const willOpen = !wasOpen;
      if (willOpen) {
        setCaptureExpanded(false);
        setAboutSparkaeExpanded(false);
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
        setSearchHelpExpanded(false);
        setAboutSparkaeExpanded(false);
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
        setSearchHelpExpanded(false);
        setCaptureExpanded(false);
        setAboutSparkaeExpanded(false);
      }
      return willOpen;
    });
    if (opening) {
      pendingScrollTargetRef.current = { kind: 'backupTransfer' };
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
    <ScrollView
      ref={scrollRef}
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
          {showBackButton ? (
            <Pressable
              onPress={handleHelpBack}
              accessibilityRole="button"
              accessibilityLabel="Back"
              hitSlop={12}
              style={({ pressed }) => [styles.headerBack, pressed ? styles.headerBackPressed : null]}>
              <SystemChevronDisc direction="back" mainColor={mainColor.mainColor} appearance="subPage" />
              <ThemedText style={styles.headerBackLabel}>Back</ThemedText>
            </Pressable>
          ) : null}
          <ThemedText style={styles.headerTitle} pointerEvents="none">
            Help
          </ThemedText>
        </View>
      </View>
      <ThemedView style={[styles.container, { backgroundColor: pageBackground }]}>
        <View style={styles.content} ref={contentRef}>
          <ThemedView
            type="backgroundElement"
            style={[styles.sectionCard, { borderColor: matchingCard.band, backgroundColor: matchingCard.background }]}>
            <Pressable
              onPress={toggleAboutSparkae}
              accessibilityRole="button"
              accessibilityState={{ expanded: aboutSparkaeExpanded }}
              accessibilityLabel="About Sparkae">
              <View
                ref={aboutSparkaeHeaderRef}
                style={[styles.accordionParentHeader, { backgroundColor: matchingCard.band }]}>
                <ThemedText
                  type="smallBold"
                  style={[styles.parentBlockTitle, { color: matchingCard.artistText }]}>
                  ABOUT SPARKAE
                </ThemedText>
                <Ionicons
                  name={aboutSparkaeExpanded ? 'chevron-down' : 'chevron-forward'}
                  size={20}
                  color={matchingCard.artistText}
                  accessibilityElementsHidden
                  importantForAccessibility="no-hide-descendants"
                />
              </View>
            </Pressable>
            {aboutSparkaeExpanded ? (
              <View style={[styles.sectionBody, { backgroundColor: matchingCard.background }]}>
                <AboutSparkaeBody captionColor={matchingCard.captionText} />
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
              accessibilityLabel="Capture notes help">
              <View
                ref={captureHelpHeaderRef}
                style={[styles.accordionParentHeader, { backgroundColor: matchingCard.band }]}>
                <ThemedText
                  type="smallBold"
                  style={[styles.parentBlockTitle, { color: matchingCard.artistText }]}>
                  CAPTURE NOTES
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
                <CaptureHelpIntro captionColor={matchingCard.captionText} />

                <View style={[styles.nestedAccordion, { borderColor: mainColor.mainColorAccentMidBorder }]}>
                  <Pressable
                    onPress={() => toggleCaptureSubsection('requiredFields')}
                    accessibilityRole="button"
                    accessibilityState={{ expanded: captureSubsectionOpen.requiredFields }}
                    accessibilityLabel="Required fields">
                    <View
                      ref={(node) => {
                        captureSubsectionHeaderRefs.current.requiredFields = node;
                      }}
                      style={[styles.nestedAccordionHeader, { backgroundColor: mainColor.mainColorAccentMid }]}>
                      <ThemedText
                        type="smallBold"
                        style={[styles.nestedAccordionTitle, { color: matchingCard.artistText }]}>
                        Required Fields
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
                      <CaptureHelpRequiredFieldsBody bodyColor={recentCaptionColor} />
                    </View>
                  ) : null}
                </View>

                <View style={[styles.nestedAccordion, { borderColor: mainColor.mainColorAccentMidBorder }]}>
                  <Pressable
                    onPress={() => toggleCaptureSubsection('optionalDetails')}
                    accessibilityRole="button"
                    accessibilityState={{ expanded: captureSubsectionOpen.optionalDetails }}
                    accessibilityLabel="Optional details">
                    <View
                      ref={(node) => {
                        captureSubsectionHeaderRefs.current.optionalDetails = node;
                      }}
                      style={[styles.nestedAccordionHeader, { backgroundColor: mainColor.mainColorAccentMid }]}>
                      <ThemedText
                        type="smallBold"
                        style={[styles.nestedAccordionTitle, { color: matchingCard.artistText }]}>
                        Optional Details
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
                      <CaptureHelpOptionalDetailsBody bodyColor={recentCaptionColor} />
                    </View>
                  ) : null}
                </View>

                <View style={[styles.nestedAccordion, { borderColor: mainColor.mainColorAccentMidBorder }]}>
                  <Pressable
                    onPress={() => toggleCaptureSubsection('editMode')}
                    accessibilityRole="button"
                    accessibilityState={{ expanded: captureSubsectionOpen.editMode }}
                    accessibilityLabel="Edit a note">
                    <View
                      ref={(node) => {
                        captureSubsectionHeaderRefs.current.editMode = node;
                      }}
                      style={[styles.nestedAccordionHeader, { backgroundColor: mainColor.mainColorAccentMid }]}>
                      <ThemedText
                        type="smallBold"
                        style={[styles.nestedAccordionTitle, { color: matchingCard.artistText }]}>
                        Edit a Note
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
                      <CaptureHelpEditNoteBody bodyColor={recentCaptionColor} />
                    </View>
                  ) : null}
                </View>

                <View style={[styles.nestedAccordion, { borderColor: mainColor.mainColorAccentMidBorder }]}>
                  <Pressable
                    onPress={() => toggleCaptureSubsection('tips')}
                    accessibilityRole="button"
                    accessibilityState={{ expanded: captureSubsectionOpen.tips }}
                    accessibilityLabel="Tips">
                    <View
                      ref={(node) => {
                        captureSubsectionHeaderRefs.current.tips = node;
                      }}
                      style={[styles.nestedAccordionHeader, { backgroundColor: mainColor.mainColorAccentMid }]}>
                      <ThemedText
                        type="smallBold"
                        style={[styles.nestedAccordionTitle, { color: matchingCard.artistText }]}>
                        Tips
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
                      <CaptureHelpTipsBody bodyColor={recentCaptionColor} />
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
              accessibilityLabel="Search for notes help">
              <View
                ref={searchHelpHeaderRef}
                style={[styles.accordionParentHeader, { backgroundColor: matchingCard.band }]}>
                <ThemedText
                  type="smallBold"
                  style={[styles.parentBlockTitle, { color: matchingCard.artistText }]}>
                  SEARCH FOR NOTES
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
                <ThemedText type="small" style={[styles.searchHelpIntro, { color: matchingCard.captionText }]}>
                  Search combines free-text tokens with optional structured filters. Tokens match in a forgiving way
                  (accents folded, case-insensitive). Several optional words act like OR: a note matches if any of them
                  hit, unless you use + or − operators.
                </ThemedText>

                <View style={[styles.nestedAccordion, { borderColor: mainColor.mainColorAccentMidBorder }]}>
                  <Pressable
                    onPress={() => toggleSubsection('operators')}
                    accessibilityRole="button"
                    accessibilityState={{ expanded: subsectionOpen.operators }}
                    accessibilityLabel="Operators and quotes">
                    <View
                      ref={(node) => {
                        subsectionHeaderRefs.current.operators = node;
                      }}
                      style={[styles.nestedAccordionHeader, { backgroundColor: mainColor.mainColorAccentMid }]}>
                      <ThemedText
                        type="smallBold"
                        style={[styles.nestedAccordionTitle, { color: matchingCard.artistText }]}>
                        Operators & Quotes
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
                      <ThemedText type="smallBold" style={[styles.bulletLead, { color: recentCard.valueText }]}>
                        Plain word
                      </ThemedText>
                      <ThemedText type="small" style={[styles.bulletBody, { color: recentCaptionColor }]}>
                        Optional match (OR with other plain words).
                      </ThemedText>
                      <ThemedText type="smallBold" style={[styles.bulletLead, { color: recentCard.valueText }]}>
                        +word
                      </ThemedText>
                      <ThemedText type="small" style={[styles.bulletBody, { color: recentCaptionColor }]}>
                        Required: the note must contain this word somewhere in searchable text.
                      </ThemedText>
                      <ThemedText type="smallBold" style={[styles.bulletLead, { color: recentCard.valueText }]}>
                        −word
                      </ThemedText>
                      <ThemedText type="small" style={[styles.bulletBody, { color: recentCaptionColor }]}>
                        Excluded: the note must not contain this word.
                      </ThemedText>
                      <ThemedText type="smallBold" style={[styles.bulletLead, { color: recentCard.valueText }]}>
                        &quot;some words&quot;
                      </ThemedText>
                      <ThemedText type="small" style={[styles.bulletBody, { color: recentCaptionColor }]}>
                        Double quotes group spaces: only text inside quotes is one token. Close every opening quote or
                        you will see a reminder warning.
                      </ThemedText>
                      <ThemedText type="smallBold" style={[styles.bulletLead, { color: recentCard.valueText }]}>
                        filter:value
                      </ThemedText>
                      <ThemedText type="small" style={[styles.bulletBody, { color: recentCaptionColor }]}>
                        Structured filter: alias (short or long), colon, then value. Prefix +filter:value or −filter:value
                        to require or exclude that match.
                      </ThemedText>
                    </View>
                  ) : null}
                </View>

                <View nativeID={SEARCH_SECTION_ID} style={styles.filtersAnchor}>
                  <View style={[styles.nestedAccordion, { borderColor: mainColor.mainColorAccentMidBorder }]}>
                    <Pressable
                      onPress={() => toggleSubsection('filters')}
                      accessibilityRole="button"
                      accessibilityState={{ expanded: subsectionOpen.filters }}
                      accessibilityLabel="Filters">
                      <View
                        ref={(node) => {
                          subsectionHeaderRefs.current.filters = node;
                        }}
                        style={[styles.nestedAccordionHeader, { backgroundColor: mainColor.mainColorAccentMid }]}>
                        <ThemedText
                          type="smallBold"
                          style={[styles.nestedAccordionTitle, { color: matchingCard.artistText }]}>
                          Filters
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
                        <ThemedText
                          type="small"
                          style={[styles.sectionIntro, styles.filtersAlignedText, { color: recentCaptionColor }]}>
                          Every supported filter is listed below with short and long aliases. Values are normalized like
                          plain tokens unless noted.
                        </ThemedText>
                        <ThemedText type="small" style={[styles.filtersAlignedText, { color: recentCaptionColor }]}>
                          Accent-insensitive text. Multi-word values: wrap in double quotes, e.g.
                          title:&quot;it&apos;s my life&quot;.
                        </ThemedText>
                        <ThemedText type="small" style={[styles.filtersAlignedText, { color: recentCaptionColor }]}>
                          Boolean filters (Compilation, Mix): short aliases (c, m) accept y or n; long aliases accept
                          yes or no.
                        </ThemedText>
                        <ThemedText type="small" style={[styles.filtersAlignedText, { color: recentCaptionColor }]}>
                          Time filters (Start time, End time, Duration): use hh:mm:ss in search (e.g. 01:05:30). While
                          capturing a note, mm:ss entry is also accepted; values are stored as hh:mm:ss.
                        </ThemedText>
                        {SEARCH_HELP_TAG_GROUPS.map((group) => (
                          <FilterTableSection
                            key={group.category}
                            category={group.category}
                            fields={group.fields}
                            aliasMap={aliasMap}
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

                <View style={[styles.nestedAccordion, { borderColor: mainColor.mainColorAccentMidBorder }]}>
                  <Pressable
                    onPress={() => toggleSubsection('examples')}
                    accessibilityRole="button"
                    accessibilityState={{ expanded: subsectionOpen.examples }}
                    accessibilityLabel="Examples">
                    <View
                      ref={(node) => {
                        subsectionHeaderRefs.current.examples = node;
                      }}
                      style={[styles.nestedAccordionHeader, { backgroundColor: mainColor.mainColorAccentMid }]}>
                      <ThemedText
                        type="smallBold"
                        style={[styles.nestedAccordionTitle, { color: matchingCard.artistText }]}>
                        Examples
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
                      {EXAMPLE_QUERIES.map((ex, index) => (
                        <View
                          key={ex.title}
                          style={[
                            styles.exampleBlock,
                            index < EXAMPLE_QUERIES.length - 1
                              ? { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: mainColor.mainColorAccentMidBorder }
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
                                Short filter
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
                                Long filter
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

                <View style={[styles.nestedAccordion, { borderColor: mainColor.mainColorAccentMidBorder }]}>
                  <Pressable
                    onPress={() => toggleSubsection('troubleshooting')}
                    accessibilityRole="button"
                    accessibilityState={{ expanded: subsectionOpen.troubleshooting }}
                    accessibilityLabel="Troubleshooting">
                    <View
                      ref={(node) => {
                        subsectionHeaderRefs.current.troubleshooting = node;
                      }}
                      style={[styles.nestedAccordionHeader, { backgroundColor: mainColor.mainColorAccentMid }]}>
                      <ThemedText
                        type="smallBold"
                        style={[styles.nestedAccordionTitle, { color: matchingCard.artistText }]}>
                        Troubleshooting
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
                      <ThemedText type="smallBold" style={[styles.bulletLead, { color: recentCard.valueText }]}>
                        Unknown filter
                      </ThemedText>
                      <ThemedText type="small" style={[styles.bulletBody, { color: recentCaptionColor }]}>
                        If the alias is not in the list above, the parser shows “Unknown filter: …” and skips that
                        token.
                      </ThemedText>
                      <ThemedText type="smallBold" style={[styles.bulletLead, { color: recentCard.valueText }]}>
                        Invalid boolean
                      </ThemedText>
                      <ThemedText type="small" style={[styles.bulletBody, { color: recentCaptionColor }]}>
                        compilation/mix only accept yes/no; c/m only accept y/n. Anything else yields a warning and the
                        token is ignored.
                      </ThemedText>
                      <ThemedText type="smallBold" style={[styles.bulletLead, { color: recentCard.valueText }]}>
                        Incomplete filter
                      </ThemedText>
                      <ThemedText type="small" style={[styles.bulletBody, { color: recentCaptionColor }]}>
                        A token like ar: with no value yet is ignored until you finish typing the value.
                      </ThemedText>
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
              accessibilityLabel="Backup and transfer help">
              <View
                ref={backupTransferHeaderRef}
                style={[styles.accordionParentHeader, { backgroundColor: matchingCard.band }]}>
                <ThemedText
                  type="smallBold"
                  style={[styles.parentBlockTitle, { color: matchingCard.artistText }]}>
                  BACKUP & TRANSFER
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
              <View style={[styles.sectionBody, { backgroundColor: matchingCard.background }]}>
                <BackupTransferHelpBody captionColor={matchingCard.captionText} />
              </View>
            ) : null}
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
    alignItems: 'stretch',
  },
  headerBar: {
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
  bulletLead: {
    marginTop: Spacing.one,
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
