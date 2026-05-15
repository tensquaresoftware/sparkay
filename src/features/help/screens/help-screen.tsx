import { useFocusEffect } from '@react-navigation/native';
import { useLocalSearchParams } from 'expo-router';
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
import { SEARCH_HELP_TAG_GROUPS } from '@/features/search/constants/search-help-tag-groups';
import { getSearchTagAliasesByField, type SearchTagField } from '@/features/search/services/query-parser';
import { BottomTabInset, Colors, Spacing, UIColors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useMainColor, useMatchingNoteCardColors } from '@/hooks/use-main-color';
import { useTheme } from '@/hooks/use-theme';
import { getHeaderBarShadowStyle } from '@/shared/styles/header-bar-shadow';

const SEARCH_SECTION_ID = 'search-reference';

/** Gap between sticky Help header and a scrolled-to subsection title bar. */
const SUBSECTION_SCROLL_TOP_GAP = Spacing.two;

type HelpScrollTarget =
  | { kind: 'searchHelp' }
  | { kind: 'subsection'; key: SearchSubsectionKey };

/** Matches table row inner padding so copy lines up with the FILTER column. */
const FILTER_TABLE_ROW_PADDING = Spacing.one + 2;
const FILTER_TABLE_TEXT_INSET = FILTER_TABLE_ROW_PADDING + 1;

type SearchSubsectionKey = 'operators' | 'filters' | 'examples' | 'troubleshooting';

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

export function HelpScreen() {
  const insets = useSafeAreaInsets();
  const isDark = useColorScheme() === 'dark';
  const theme = useTheme();
  const mainColor = useMainColor();
  const params = useLocalSearchParams<{ section?: string | string[] }>();
  const section = Array.isArray(params.section) ? params.section[0] : params.section;
  const scrollRef = useRef<ScrollView>(null);
  const contentRef = useRef<View>(null);
  const searchHelpHeaderRef = useRef<View>(null);
  const subsectionHeaderRefs = useRef<Partial<Record<SearchSubsectionKey, View | null>>>({});
  const pendingScrollTargetRef = useRef<HelpScrollTarget | null>(null);
  const searchHelpExpandedRef = useRef(false);
  const subsectionOpenRef = useRef(ALL_SUBSECTIONS_COLLAPSED);
  const [aboutSparkaeExpanded, setAboutSparkaeExpanded] = useState(true);
  const [searchHelpExpanded, setSearchHelpExpanded] = useState(false);
  const [captureExpanded, setCaptureExpanded] = useState(false);
  const [subsectionOpen, setSubsectionOpen] = useState(ALL_SUBSECTIONS_COLLAPSED);
  searchHelpExpandedRef.current = searchHelpExpanded;
  subsectionOpenRef.current = subsectionOpen;

  const aliasMap = getSearchTagAliasesByField();

  const syncAccordionStateFromRoute = useCallback(() => {
    if (section === 'search') {
      setAboutSparkaeExpanded(false);
      setSearchHelpExpanded(true);
      setCaptureExpanded(false);
      setSubsectionOpen({ ...ALL_SUBSECTIONS_COLLAPSED });
      pendingScrollTargetRef.current = { kind: 'searchHelp' };
    } else {
      setAboutSparkaeExpanded(true);
      setSearchHelpExpanded(false);
      setCaptureExpanded(false);
      setSubsectionOpen({ ...ALL_SUBSECTIONS_COLLAPSED });
    }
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
      pending.kind === 'searchHelp' ? searchHelpExpanded : subsectionOpen[pending.key];
    if (!isReady) {
      return;
    }

    pendingScrollTargetRef.current = null;
    const target =
      pending.kind === 'searchHelp'
        ? searchHelpHeaderRef.current
        : (subsectionHeaderRefs.current[pending.key] ?? null);
    scrollContentChildBelowHeader(target);
  }, [searchHelpExpanded, subsectionOpen, scrollContentChildBelowHeader]);

  useEffect(() => {
    if (!pendingScrollTargetRef.current) {
      return;
    }
    const task = InteractionManager.runAfterInteractions(() => {
      runPendingHelpScroll();
    });
    return () => task.cancel();
  }, [searchHelpExpanded, subsectionOpen, runPendingHelpScroll]);

  const toggleAboutSparkae = useCallback(() => {
    runAccordionLayoutAnimation();
    setAboutSparkaeExpanded((wasOpen) => {
      const willOpen = !wasOpen;
      if (willOpen) {
        setSearchHelpExpanded(false);
        setCaptureExpanded(false);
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
      }
      return willOpen;
    });
    if (opening) {
      pendingScrollTargetRef.current = { kind: 'searchHelp' };
    }
  }, []);

  const toggleCapture = useCallback(() => {
    runAccordionLayoutAnimation();
    setCaptureExpanded((wasOpen) => {
      const willOpen = !wasOpen;
      if (willOpen) {
        setSearchHelpExpanded(false);
        setAboutSparkaeExpanded(false);
      }
      return willOpen;
    });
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

  const neutralCardBorder =
    theme.background === Colors.dark.background ? UIColors.input.borderDark : UIColors.input.borderLight;
  const matchingCard = useMatchingNoteCardColors();
  const recentCard =
    theme.background === Colors.dark.background ? UIColors.noteCards.recent.dark : UIColors.noteCards.recent.light;
  const recentCaptionColor =
    theme.background === Colors.dark.background ? Colors.dark.textSecondary : Colors.light.textSecondary;
  const pageBackground =
    theme.background === Colors.dark.background ? Colors.dark.backgroundSelected : Colors.light.backgroundElement;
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
        <ThemedText style={styles.headerTitle}>Help</ThemedText>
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
              <View style={[styles.accordionParentHeader, { backgroundColor: matchingCard.band }]}>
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
                <ThemedText type="small" style={{ color: matchingCard.captionText }}>
                  Sparkae helps music producers, sound professionals, and curious listeners keep musical creativity within
                  reach.
                </ThemedText>
                <ThemedText type="small" style={{ color: matchingCard.captionText }}>
                  Turn sparks of inspiration — Tracks, Gigs, References, etc. — into notes: each one can describe a musical
                  event that matters to you in plain language, plus free comments for anything else on your mind.
                </ThemedText>
                <ThemedText type="small" style={{ color: matchingCard.captionText }}>
                  When you need to act on a feeling or a direction, structured search and filters bring the right notes back
                  fast. Re-reading those notes can reignite your creative momentum.
                </ThemedText>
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
              accessibilityLabel="Search help">
              <View
                ref={searchHelpHeaderRef}
                style={[styles.accordionParentHeader, { backgroundColor: matchingCard.band }]}>
                <ThemedText
                  type="smallBold"
                  style={[styles.parentBlockTitle, { color: matchingCard.artistText }]}>
                  SEARCH HELP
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
              onPress={toggleCapture}
              accessibilityRole="button"
              accessibilityState={{ expanded: captureExpanded }}
              accessibilityLabel="Capture help">
              <View style={[styles.accordionParentHeader, { backgroundColor: matchingCard.band }]}>
                <ThemedText
                  type="smallBold"
                  style={[styles.parentBlockTitle, { color: matchingCard.artistText }]}>
                  CAPTURE HELP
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
              <View style={[styles.sectionBody, { backgroundColor: matchingCard.background }]}>
                <ThemedText type="small" style={{ color: matchingCard.captionText }}>
                  Coming soon. Short guides for Capture will live here.
                </ThemedText>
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
  headerTitle: {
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
