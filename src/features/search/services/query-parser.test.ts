import { parseQuery } from '@/features/search/services/query-parser';

describe('parseQuery', () => {
  it('collects a free-text token as an optional term', () => {
    expect(parseQuery('Ambient').optionalTerms).toEqual(['ambient']);
  });

  it('collects a plus-prefixed token as a required term', () => {
    expect(parseQuery('+kick').requiredTerms).toEqual(['kick']);
  });

  it('collects a minus-prefixed token as an excluded term', () => {
    expect(parseQuery('-vocal').excludedTerms).toEqual(['vocal']);
  });

  it('maps the artist alias to an artist tag filter', () => {
    expect(parseQuery('ar:Burial').tagFilters).toEqual([
      { field: 'artist', value: 'burial', isExcluded: false },
    ]);
  });

  it('warns when a tag alias is unknown', () => {
    expect(parseQuery('zz:value').warnings).toEqual([
      { code: 'unknownFilter', rawAlias: 'zz' },
    ]);
  });

  it('warns when a quote stays open after non-whitespace text', () => {
    expect(parseQuery('"deep cut').warnings).toEqual([{ code: 'unclosedQuote' }]);
  });

  it('does not warn when the last quote has only trailing whitespace', () => {
    expect(parseQuery('kick "').warnings).toEqual([]);
  });

  it('folds accents before matching free text', () => {
    expect(parseQuery('Été').optionalTerms).toEqual(['ete']);
  });
});
