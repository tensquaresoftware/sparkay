import type { AppLocale } from '@/i18n/types';

export type TranslationCatalog = Record<string, string>;

function getNestedValue(catalog: TranslationCatalog, key: string): string | undefined {
  if (key in catalog) {
    return catalog[key];
  }
  const parts = key.split('.');
  let cursor: unknown = catalog;
  for (const part of parts) {
    if (cursor == null || typeof cursor !== 'object' || !(part in cursor)) {
      return undefined;
    }
    cursor = (cursor as Record<string, unknown>)[part];
  }
  return typeof cursor === 'string' ? cursor : undefined;
}

export function createTranslator(
  catalog: TranslationCatalog,
  fallbackCatalog: TranslationCatalog
) {
  return function translate(
    key: string,
    params?: Record<string, string | number>
  ): string {
    const template = getNestedValue(catalog, key) ?? getNestedValue(fallbackCatalog, key);
    if (template === undefined) {
      if (__DEV__) {
        console.warn(`[i18n] Missing translation key: ${key}`);
      }
      return key;
    }
    if (!params) {
      return template;
    }
    return template.replace(/\{\{(\w+)\}\}/g, (_, name: string) => {
      const value = params[name];
      return value === undefined ? `{{${name}}}` : String(value);
    });
  };
}

export type TranslateFn = ReturnType<typeof createTranslator>;

export type LocaleCatalogBundle = {
  strings: TranslationCatalog;
  nested: Record<string, unknown>;
};

export function flattenCatalog(
  nested: Record<string, unknown>,
  prefix = ''
): TranslationCatalog {
  const flat: TranslationCatalog = {};
  for (const [key, value] of Object.entries(nested)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (typeof value === 'string') {
      flat[path] = value;
    } else if (value && typeof value === 'object' && !Array.isArray(value)) {
      Object.assign(flat, flattenCatalog(value as Record<string, unknown>, path));
    }
  }
  return flat;
}

export function buildCatalogBundle(nested: Record<string, unknown>): LocaleCatalogBundle {
  const flat = flattenCatalog(nested);
  return { strings: flat, nested };
}

export function getCatalogForLocale(
  locale: AppLocale,
  catalogs: Record<AppLocale, LocaleCatalogBundle>
): LocaleCatalogBundle {
  return catalogs[locale];
}
