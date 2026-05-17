import type { AppLocale } from '@/i18n/types';
import { buildCatalogBundle, type LocaleCatalogBundle } from '@/i18n/translate';
import { appEn } from '@/i18n/locales/app-en';
import { appFr } from '@/i18n/locales/app-fr';

const catalogs: Record<AppLocale, LocaleCatalogBundle> = {
  en: buildCatalogBundle(appEn),
  fr: buildCatalogBundle(appFr),
};

export function getCatalogForLocale(locale: AppLocale): LocaleCatalogBundle {
  return catalogs[locale];
}
