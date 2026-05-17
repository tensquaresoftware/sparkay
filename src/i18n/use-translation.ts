import { useMemo } from 'react';

import { getCatalogForLocale } from '@/i18n/catalogs';
import { createTranslator, type TranslateFn } from '@/i18n/translate';
import { useActiveAppLocale } from '@/features/settings/store/language-preference-store';

export function useTranslation(): { t: TranslateFn; locale: ReturnType<typeof useActiveAppLocale> } {
  const locale = useActiveAppLocale();
  const t = useMemo(() => {
    const { strings } = getCatalogForLocale(locale);
    const { strings: fallback } = getCatalogForLocale('en');
    return createTranslator(strings, fallback);
  }, [locale]);
  return { t, locale };
}
