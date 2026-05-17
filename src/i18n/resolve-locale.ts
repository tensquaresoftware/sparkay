import { getLocales } from 'expo-localization';

import type { AppLocale, LanguagePreferenceMode } from '@/i18n/types';

const SUPPORTED_LOCALES = new Set<AppLocale>(['en', 'fr']);

export function normalizeDeviceLocaleTag(tag: string | undefined | null): AppLocale {
  if (!tag) {
    return 'en';
  }
  const primary = tag.split('-')[0]?.toLowerCase();
  if (primary === 'fr') {
    return 'fr';
  }
  return 'en';
}

export function getDeviceAppLocale(): AppLocale {
  const [primary] = getLocales();
  return normalizeDeviceLocaleTag(primary?.languageCode ?? primary?.languageTag);
}

export function resolveAppLocale(preference: LanguagePreferenceMode): AppLocale {
  if (preference === 'system') {
    return getDeviceAppLocale();
  }
  return preference;
}

export function isAppLocale(value: string): value is AppLocale {
  return SUPPORTED_LOCALES.has(value as AppLocale);
}
