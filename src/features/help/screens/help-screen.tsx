import { useFocusEffect } from '@react-navigation/native';
import { useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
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
import { useTheme } from '@/hooks/use-theme';
import { getHeaderBarShadowStyle } from '@/shared/styles/header-bar-shadow';

const SEARCH_SECTION_ID = 'search-reference';

type SearchSubsectionKey = 'operators' | 'filters' | 'examples' | 'troubleshooting';

const FIELD_LABELS: Record<SearchTagField, string> = {
  noteYear: 'Calendar year of the note',
  noteMonth: 'Month of the note (1–12)',
  noteDate: 'Full note date',
  noteDay: 'Day of month of the note',
  artist: 'Artist name',
  album: 'Album name',
  title: 'Track / work title',
  genre: 'Genre',
  description: 'Note / event description',
  startTime: 'Event start time',
  endTime: 'Event end time',
  trackNumber: 'Track number',
  duration: 'Duration',
  tempo: 'Tempo / BPM',
  label: 'Record label',
  releaseYear: 'Original release year',
  isCompilation: 'Compilation flag',
  isMix: 'Mix flag',
  comments: 'Comments text',
};

const EXAMPLE_QUERIES: readonly { title: string; query: string; note: string }[] = [
  {
    title: 'Artist contains text',
    query: 'ar:queen',
    note: 'Matches notes whose artist normalizes to contain “queen”.',
  },
  {
    title: 'Quoted multi-word value',
    query: 'artist:"depeche mode"',
    note: 'Spaces inside quotes stay in the value; accent marks are folded when matching.',
  },
  {
    title: 'Required and excluded keywords',
    query: '+guitar -drum',
    note: '+ means the word must appear; − means it must not. Other words are optional (OR-style).',
  },
  {
    title: 'Combine filters and keywords',
    query: 'ny:2024 g:jazz live',
    note: 'Note year 2024, genre jazz, and the word “live” as an optional term.',
  },
  {
    title: 'Exclude compilations (short boolean)',
    query: '-c:y',
    note: 'Short aliases c and m only accept y or n after the colon.',
  },
  {
    title: 'Require non-compilation (long boolean)',
    query: 'compilation:no',
    note: 'Long aliases compilation and mix accept yes or no.',
  },
  {
    title: 'Negated filter',
    query: '-al:remix',
    note: 'Leading + / − on a filter excludes or keeps the structured match.',
  },
];

function formatAliasList(aliases: readonly string[]) {
  return aliases.map((a) => `${a}:`).join(' · ');
}

function valueHintForField(field: SearchTagField): string {
  if (field === 'isCompilation' || field === 'isMix') {
    return 'Short form (c, m): use y or n. Long form (compilation, mix): use yes or no.';
  }
  return 'Accent-insensitive text. Multi-word values: wrap in double quotes, e.g. title:"love song".';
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
  const params = useLocalSearchParams<{ section?: string | string[] }>();
  const section = Array.isArray(params.section) ? params.section[0] : params.section;
  const scrollRef = useRef<ScrollView>(null);
  const contentRef = useRef<View>(null);
  const searchHelpBodyRef = useRef<View>(null);
  const [headerBarHeight, setHeaderBarHeight] = useState(0);
  const [searchHelpExpanded, setSearchHelpExpanded] = useState(false);
  const [captureExpanded, setCaptureExpanded] = useState(false);
  const [subsectionOpen, setSubsectionOpen] = useState(ALL_SUBSECTIONS_COLLAPSED);

  const aliasMap = getSearchTagAliasesByField();

  const syncAccordionStateFromRoute = useCallback(() => {
    if (section === 'search') {
      setSearchHelpExpanded(true);
      setCaptureExpanded(false);
      setSubsectionOpen({ ...ALL_SUBSECTIONS_COLLAPSED });
    } else {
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

  const scrollToSearchHelpBody = useCallback(() => {
    const content = contentRef.current;
    const body = searchHelpBodyRef.current;
    if (!content || !body) {
      return;
    }
    body.measureLayout(
      content,
      (_x, y) => {
        scrollRef.current?.scrollTo({
          y: Math.max(0, headerBarHeight + Spacing.three + y - Spacing.two),
          animated: true,
        });
      },
      () => {
        // measureLayout failed (e.g. node not ready); ignore
      },
    );
  }, [headerBarHeight]);

  useEffect(() => {
    if (section !== 'search' || !searchHelpExpanded) {
      return;
    }
    const id = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        scrollToSearchHelpBody();
      });
    });
    return () => cancelAnimationFrame(id);
  }, [section, searchHelpExpanded, scrollToSearchHelpBody]);

  const toggleSearchHelp = useCallback(() => {
    runAccordionLayoutAnimation();
    setSearchHelpExpanded((v) => !v);
  }, []);

  const toggleCapture = useCallback(() => {
    runAccordionLayoutAnimation();
    setCaptureExpanded((v) => !v);
  }, []);

  const toggleSubsection = useCallback((key: SearchSubsectionKey) => {
    runAccordionLayoutAnimation();
    setSubsectionOpen((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const neutralCardBorder =
    theme.background === Colors.dark.background ? UIColors.input.borderDark : UIColors.input.borderLight;
  const matchingCard = UIColors.noteCards.matching;
  const recentCard =
    theme.background === Colors.dark.background ? UIColors.noteCards.recent.dark : UIColors.noteCards.recent.light;
  const recentCaptionColor =
    theme.background === Colors.dark.background ? Colors.dark.textSecondary : Colors.light.textSecondary;
  const pageBackground =
    theme.background === Colors.dark.background ? Colors.dark.backgroundSelected : Colors.light.backgroundElement;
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
        onLayout={(event) => setHeaderBarHeight(event.nativeEvent.layout.height)}
        style={[styles.headerBar, { paddingTop: insets.top + Spacing.half }, getHeaderBarShadowStyle(isDark)]}>
        <ThemedText style={styles.headerTitle}>Help</ThemedText>
      </View>
      <ThemedView style={[styles.container, { backgroundColor: pageBackground }]}>
        <View style={styles.content} ref={contentRef}>
          <ThemedView
            type="backgroundElement"
            style={[styles.sectionCard, { borderColor: matchingCard.band, backgroundColor: matchingCard.background }]}>
            <View style={[styles.sectionTitleBar, { backgroundColor: matchingCard.band }]}>
              <ThemedText
                type="smallBold"
                style={[styles.parentBlockTitle, { color: matchingCard.artistText }]}>
                ABOUT SPARKAE
              </ThemedText>
            </View>
            <View style={[styles.sectionBody, { backgroundColor: matchingCard.background }]}>
              <ThemedText type="small" style={{ color: matchingCard.captionText }}>
                Sparkae is for music producers and curious listeners: capture sparks of inspiration—tracks, gigs,
                references—and find them again with search and structured filters.
              </ThemedText>
            </View>
          </ThemedView>

          <ThemedView
            type="backgroundElement"
            style={[styles.sectionCard, { borderColor: matchingCard.band, backgroundColor: matchingCard.background }]}>
            <Pressable
              onPress={toggleSearchHelp}
              accessibilityRole="button"
              accessibilityState={{ expanded: searchHelpExpanded }}
              accessibilityLabel="Search help">
              <View style={[styles.accordionParentHeader, { backgroundColor: matchingCard.band }]}>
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
              <View ref={searchHelpBodyRef} style={[styles.searchHelpInner, { backgroundColor: matchingCard.background }]}>
                <ThemedText type="small" style={[styles.searchHelpIntro, { color: matchingCard.captionText }]}>
                  Search combines free-text tokens with optional structured filters. Tokens match in a forgiving way
                  (accents folded, case-insensitive). Several optional words act like OR: a note matches if any of them
                  hit, unless you use + or − rules below.
                </ThemedText>

                <View style={[styles.nestedAccordion, { borderColor: recentCard.band }]}>
                  <Pressable
                    onPress={() => toggleSubsection('operators')}
                    accessibilityRole="button"
                    accessibilityState={{ expanded: subsectionOpen.operators }}
                    accessibilityLabel="Operators and quotes">
                    <View
                      style={[styles.nestedAccordionHeader, { backgroundColor: recentCard.band }]}>
                      <ThemedText
                        type="smallBold"
                        style={[styles.nestedAccordionTitle, { color: recentCard.artistText }]}>
                        Operators & Quotes
                      </ThemedText>
                      <Ionicons
                        name={subsectionOpen.operators ? 'chevron-down' : 'chevron-forward'}
                        size={18}
                        color={recentCard.artistText}
                        accessibilityElementsHidden
                        importantForAccessibility="no-hide-descendants"
                      />
                    </View>
                  </Pressable>
                  {subsectionOpen.operators ? (
                    <View style={[styles.nestedAccordionBody, { backgroundColor: recentCard.background }]}>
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
                        Required: the note must contain this term somewhere in searchable text.
                      </ThemedText>
                      <ThemedText type="smallBold" style={[styles.bulletLead, { color: recentCard.valueText }]}>
                        −word
                      </ThemedText>
                      <ThemedText type="small" style={[styles.bulletBody, { color: recentCaptionColor }]}>
                        Excluded: the note must not contain this term.
                      </ThemedText>
                      <ThemedText type="smallBold" style={[styles.bulletLead, { color: recentCard.valueText }]}>
                        &quot;…&quot;
                      </ThemedText>
                      <ThemedText type="small" style={[styles.bulletBody, { color: recentCaptionColor }]}>
                        Double quotes group spaces: only text inside quotes is one token. Close every opening quote or
                        you will see a reminder warning.
                      </ThemedText>
                      <ThemedText type="smallBold" style={[styles.bulletLead, { color: recentCard.valueText }]}>
                        filter:value
                      </ThemedText>
                      <ThemedText type="small" style={[styles.bulletBody, { color: recentCaptionColor }]}>
                        Structured filter: alias (short or long), colon, then value. Prefix +filter: or −filter: to
                        require or exclude that match.
                      </ThemedText>
                    </View>
                  ) : null}
                </View>

                <View nativeID={SEARCH_SECTION_ID} style={styles.filtersAnchor}>
                  <View style={[styles.nestedAccordion, { borderColor: recentCard.band }]}>
                    <Pressable
                      onPress={() => toggleSubsection('filters')}
                      accessibilityRole="button"
                      accessibilityState={{ expanded: subsectionOpen.filters }}
                      accessibilityLabel="Filters">
                      <View
                        style={[styles.nestedAccordionHeader, { backgroundColor: recentCard.band }]}>
                        <ThemedText
                          type="smallBold"
                          style={[styles.nestedAccordionTitle, { color: recentCard.artistText }]}>
                          Filters
                        </ThemedText>
                        <Ionicons
                          name={subsectionOpen.filters ? 'chevron-down' : 'chevron-forward'}
                          size={18}
                          color={recentCard.artistText}
                          accessibilityElementsHidden
                          importantForAccessibility="no-hide-descendants"
                        />
                      </View>
                    </Pressable>
                    {subsectionOpen.filters ? (
                      <View style={[styles.nestedAccordionBody, { backgroundColor: recentCard.background }]}>
                        <ThemedText type="small" style={[styles.sectionIntro, { color: recentCaptionColor }]}>
                          Every supported filter is listed below with all parser aliases (short and long). Values are
                          normalized like plain tokens unless noted.
                        </ThemedText>
                        {SEARCH_HELP_TAG_GROUPS.map((group) => (
                          <View key={group.category} style={styles.filterGroup}>
                            <ThemedText type="smallBold" style={styles.filterGroupTitle}>
                              {group.category}
                            </ThemedText>
                            {group.fields.map((field) => {
                              const aliases = aliasMap.get(field);
                              if (!aliases?.length) {
                                return null;
                              }
                              return (
                                <View
                                  key={field}
                                  style={[styles.filterRow, { borderBottomColor: neutralCardBorder }]}>
                                  <ThemedText type="smallBold" style={[styles.fieldName, { color: recentCard.valueText }]}>
                                    {field}
                                  </ThemedText>
                                  <ThemedText type="small" style={{ color: recentCaptionColor }}>
                                    {FIELD_LABELS[field]}
                                  </ThemedText>
                                  <ThemedText
                                    type="small"
                                    style={[styles.monoLine, { color: recentCard.valueText }]}
                                    selectable>
                                    {formatAliasList(aliases)}
                                  </ThemedText>
                                  <ThemedText type="small" style={{ color: recentCaptionColor }}>
                                    {valueHintForField(field)}
                                  </ThemedText>
                                </View>
                              );
                            })}
                          </View>
                        ))}
                      </View>
                    ) : null}
                  </View>
                </View>

                <View style={[styles.nestedAccordion, { borderColor: recentCard.band }]}>
                  <Pressable
                    onPress={() => toggleSubsection('examples')}
                    accessibilityRole="button"
                    accessibilityState={{ expanded: subsectionOpen.examples }}
                    accessibilityLabel="Examples">
                    <View
                      style={[styles.nestedAccordionHeader, { backgroundColor: recentCard.band }]}>
                      <ThemedText
                        type="smallBold"
                        style={[styles.nestedAccordionTitle, { color: recentCard.artistText }]}>
                        Examples
                      </ThemedText>
                      <Ionicons
                        name={subsectionOpen.examples ? 'chevron-down' : 'chevron-forward'}
                        size={18}
                        color={recentCard.artistText}
                        accessibilityElementsHidden
                        importantForAccessibility="no-hide-descendants"
                      />
                    </View>
                  </Pressable>
                  {subsectionOpen.examples ? (
                    <View style={[styles.nestedAccordionBody, { backgroundColor: recentCard.background }]}>
                      {EXAMPLE_QUERIES.map((ex) => (
                        <View
                          key={ex.title}
                          style={[styles.exampleBlock, { borderBottomColor: neutralCardBorder }]}>
                          <ThemedText type="smallBold" style={{ color: recentCard.valueText }}>
                            {ex.title}
                          </ThemedText>
                          <ThemedText type="small" style={[styles.monoLine, { color: recentCard.valueText }]} selectable>
                            {ex.query}
                          </ThemedText>
                          <ThemedText type="small" style={{ color: recentCaptionColor }}>
                            {ex.note}
                          </ThemedText>
                        </View>
                      ))}
                    </View>
                  ) : null}
                </View>

                <View style={[styles.nestedAccordion, { borderColor: recentCard.band }]}>
                  <Pressable
                    onPress={() => toggleSubsection('troubleshooting')}
                    accessibilityRole="button"
                    accessibilityState={{ expanded: subsectionOpen.troubleshooting }}
                    accessibilityLabel="Troubleshooting">
                    <View
                      style={[styles.nestedAccordionHeader, { backgroundColor: recentCard.band }]}>
                      <ThemedText
                        type="smallBold"
                        style={[styles.nestedAccordionTitle, { color: recentCard.artistText }]}>
                        Troubleshooting
                      </ThemedText>
                      <Ionicons
                        name={subsectionOpen.troubleshooting ? 'chevron-down' : 'chevron-forward'}
                        size={18}
                        color={recentCard.artistText}
                        accessibilityElementsHidden
                        importantForAccessibility="no-hide-descendants"
                      />
                    </View>
                  </Pressable>
                  {subsectionOpen.troubleshooting ? (
                    <View style={[styles.nestedAccordionBody, { backgroundColor: recentCard.background }]}>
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
    backgroundColor: UIColors.brand.primary,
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
    borderWidth: StyleSheet.hairlineWidth,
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
  filterGroup: {
    gap: Spacing.two,
    marginTop: Spacing.two,
  },
  filterGroupTitle: {
    color: UIColors.brand.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    fontSize: 11,
  },
  filterRow: {
    gap: Spacing.half,
    paddingBottom: Spacing.two,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  fieldName: {
    fontFamily: Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' }),
    fontSize: 12,
  },
  monoLine: {
    fontFamily: Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' }),
    fontSize: 12,
  },
  exampleBlock: {
    gap: Spacing.half,
    paddingBottom: Spacing.two,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
});
