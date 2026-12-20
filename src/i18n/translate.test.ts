import {
  createTranslator,
  flattenCatalog,
} from '@/i18n/translate';

describe('createTranslator', () => {
  it('returns the catalog string for a known key', () => {
    const t = createTranslator({ 'tabs.home': 'HOME' }, {});
    expect(t('tabs.home')).toBe('HOME');
  });

  it('falls back to the fallback catalog when the key is missing', () => {
    const t = createTranslator({}, { 'tabs.home': 'HOME' });
    expect(t('tabs.home')).toBe('HOME');
  });

  it('interpolates named parameters in the template', () => {
    const t = createTranslator({ greet: 'Hello {{name}}' }, {});
    expect(t('greet', { name: 'Ada' })).toBe('Hello Ada');
  });

  it('returns the key when neither catalog has the string', () => {
    const t = createTranslator({}, {});
    expect(t('missing.key')).toBe('missing.key');
  });
});

describe('flattenCatalog', () => {
  it('flattens a nested catalog into dotted keys', () => {
    expect(flattenCatalog({ tabs: { home: 'HOME' } })).toEqual({ 'tabs.home': 'HOME' });
  });
});
