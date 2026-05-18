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

export type HelpBulletItem = {
  readonly lead: string;
  readonly body: string | readonly RichTextSegment[];
};

export type HelpRichParagraphs = readonly (readonly RichTextSegment[])[];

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
    readonly aboutSparkae: string;
    readonly captureNotesHelp: string;
    readonly searchNotesHelp: string;
    readonly backupTransferHelp: string;
    readonly requiredFields: string;
    readonly optionalDetails: string;
    readonly editNote: string;
    readonly tips: string;
    readonly operatorsAndQuotes: string;
    readonly filters: string;
    readonly examples: string;
    readonly troubleshooting: string;
  };
  readonly sections: {
    readonly aboutSparkae: {
      readonly title: string;
      readonly paragraphs: HelpRichParagraphs;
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
      readonly paragraphs: HelpRichParagraphs;
    };
  };
};
