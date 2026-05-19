import type { SearchTagField } from '@/features/search/services/query-parser';
import type { RichTextSegment } from '@/i18n/types';

export type HelpExampleQuery =
  | {
      readonly kind: 'operators';
      readonly title: string;
      readonly operatorLabel: string;
      readonly query: string;
      readonly note: string;
    }
  | {
      readonly kind: 'filters';
      readonly title: string;
      readonly queryShort: string;
      readonly queryLong: string;
      readonly note: string;
    };

export type HelpSearchTagGroup = {
  readonly category: string;
  readonly fields: readonly SearchTagField[];
  readonly intro?: string;
  /** When set with `intro`, show the note below the table instead of above. */
  readonly introAfterTable?: boolean;
};

/** Ionicons used in help copy; must match glyphs shown in the app header and tabs. */
export type HelpInlineIconName =
  | 'chevron-back'
  | 'home'
  | 'create'
  | 'sparkles'
  | 'help-circle'
  | 'cog'
  | 'swap-vertical-outline'
  | 'grid'
  | 'help'
  | 'bookmark'
  | 'play-skip-back'
  | 'caret-back'
  | 'caret-forward'
  | 'play-skip-forward'
  | 'reorder-four'
  | 'hand-left'
  | 'heart';

export type HelpInlineIconSpec = {
  readonly name: HelpInlineIconName;
  readonly size?: number;
};

export type HelpRichTextSegment = RichTextSegment | { readonly i: HelpInlineIconSpec };

export type HelpBulletItem = {
  readonly lead: string | readonly HelpRichTextSegment[];
  readonly leadIcons?: readonly HelpInlineIconSpec[];
  /** Example match count shown after `leadIcons` (e.g. Search header badge). */
  readonly leadMatchCount?: string;
  readonly body: string | readonly HelpRichTextSegment[];
};

export type HelpRichParagraphs = readonly (readonly HelpRichTextSegment[])[];

export type HelpScreenSubsection = {
  readonly title: string;
  readonly intro?: HelpRichParagraphs;
  readonly bullets: readonly HelpBulletItem[];
};

export type HelpContent = {
  readonly fieldLabels: Record<SearchTagField, string>;
  readonly filterTableHeaders: {
    readonly filter: string;
    readonly short: string;
    readonly long: string;
  };
  readonly exampleQueries: readonly HelpExampleQuery[];
  readonly examples: {
    readonly shortFilter: string;
    readonly longFilter: string;
  };
  readonly accessibility: {
    readonly aboutSparkay: string;
    readonly captureNotesHelp: string;
    readonly searchNotesHelp: string;
    readonly backupTransferHelp: string;
    readonly backupExportCsv: string;
    readonly backupImportCsv: string;
    readonly requiredFields: string;
    readonly optionalDetails: string;
    readonly editNote: string;
    readonly tips: string;
    readonly operatorsAndQuotes: string;
    readonly filters: string;
    readonly examples: string;
    readonly troubleshooting: string;
    readonly navigationHelp: string;
    readonly userInterfaceHelp: string;
    readonly navigationBottomTabs: string;
    readonly navigationPages: string;
    readonly navigationContextualHelp: string;
    readonly navigationHome: string;
    readonly navigationCapture: string;
    readonly navigationSearch: string;
    readonly navigationNoteDetail: string;
    readonly navigationQuickFunctions: string;
    readonly userInterfaceLanguage: string;
    readonly userInterfaceTheme: string;
    readonly userInterfaceColor: string;
  };
  readonly sections: {
    readonly aboutSparkay: {
      readonly title: string;
      readonly paragraphs: HelpRichParagraphs;
    };
    readonly navigation: {
      readonly title: string;
      readonly intro: HelpRichParagraphs;
      readonly subsections: {
        readonly bottomTabs: HelpScreenSubsection;
        readonly pages: HelpScreenSubsection;
        readonly quickFunctions: HelpScreenSubsection;
        readonly home: HelpScreenSubsection;
        readonly capture: HelpScreenSubsection;
        readonly search: HelpScreenSubsection;
        readonly noteDetail: HelpScreenSubsection;
        readonly contextualHelp: HelpScreenSubsection;
      };
    };
    readonly userInterface: {
      readonly title: string;
      readonly intro: HelpRichParagraphs;
      readonly subsections: {
        readonly language: HelpScreenSubsection;
        readonly theme: HelpScreenSubsection;
        readonly color: HelpScreenSubsection;
      };
    };
    readonly captureNotes: {
      readonly title: string;
      readonly intro: HelpRichParagraphs;
      readonly subsections: {
        readonly requiredFields: { readonly title: string; readonly paragraphs: HelpRichParagraphs };
        readonly optionalDetails: { readonly title: string; readonly paragraphs: HelpRichParagraphs };
        readonly editNote: { readonly title: string; readonly paragraphs: HelpRichParagraphs };
        readonly tips: { readonly title: string; readonly paragraphs: HelpRichParagraphs };
      };
    };
    readonly searchForNotes: {
      readonly title: string;
      readonly intro: HelpRichParagraphs;
      readonly subsections: {
        readonly operators: { readonly title: string; readonly bullets: readonly HelpBulletItem[] };
        readonly filters: {
          readonly title: string;
          readonly introParagraphs: HelpRichParagraphs;
          readonly tagGroups: readonly HelpSearchTagGroup[];
        };
        readonly examples: { readonly title: string };
        readonly troubleshooting: { readonly title: string; readonly bullets: readonly HelpBulletItem[] };
      };
    };
    readonly backupTransfer: {
      readonly title: string;
      readonly intro: HelpRichParagraphs;
      readonly subsections: {
        readonly exportCsv: { readonly title: string; readonly paragraphs: HelpRichParagraphs };
        readonly importCsv: { readonly title: string; readonly paragraphs: HelpRichParagraphs };
      };
    };
  };
};
