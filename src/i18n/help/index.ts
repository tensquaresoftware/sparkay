import { useMemo } from 'react';

import { useActiveAppLocale } from '@/features/settings/store/language-preference-store';
import { helpEn } from '@/i18n/help/content-en';
import { helpFr } from '@/i18n/help/content-fr';
import type { HelpContent } from '@/i18n/help/types';
import type { AppLocale } from '@/i18n/types';

const HELP_BY_LOCALE: Record<AppLocale, HelpContent> = {
  en: helpEn,
  fr: helpFr,
};

export function getHelpContent(locale: AppLocale): HelpContent {
  return HELP_BY_LOCALE[locale];
}

export function useHelpContent(): HelpContent {
  const locale = useActiveAppLocale();
  return useMemo(() => getHelpContent(locale), [locale]);
}

export type {
  HelpContent,
  HelpExampleQuery,
  HelpSearchTagGroup,
  HelpBulletItem,
  HelpRichParagraphs,
} from '@/i18n/help/types';
