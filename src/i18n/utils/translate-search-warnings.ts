import type { SearchParseWarning } from '@/features/search/services/query-parser';
import type { TranslateFn } from '@/i18n/translate';

export function translateSearchWarnings(warnings: SearchParseWarning[], t: TranslateFn): string[] {
  return warnings.map((warning) => {
    switch (warning.code) {
      case 'unknownFilter':
        return t('search.warnings.unknownFilter', { alias: warning.rawAlias ?? '' });
      case 'invalidBooleanShort':
        return t('search.warnings.invalidBooleanShort', { alias: warning.rawAlias ?? '' });
      case 'invalidBooleanLong':
        return t('search.warnings.invalidBooleanLong', { alias: warning.rawAlias ?? '' });
      case 'invalidFilter':
        return t('search.warnings.invalidFilter', { alias: warning.rawAlias ?? '' });
      case 'unclosedQuote':
        return t('search.warnings.unclosedQuote');
      default:
        return warning.code;
    }
  });
}
