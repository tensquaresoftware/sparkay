export type AppLocale = 'en' | 'fr';

export type LanguagePreferenceMode = 'system' | AppLocale;

export type RichTextSegment = { readonly t: string } | { readonly b: string };
