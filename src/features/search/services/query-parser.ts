export type ParsedQuery = {
  requiredTerms: string[];
  excludedTerms: string[];
  optionalTerms: string[];
};

function normalizeText(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function parseQuery(rawQuery: string): ParsedQuery {
  const tokens = rawQuery
    .split(/\s+/)
    .map((token) => token.trim())
    .filter(Boolean)
    .map((token) => normalizeText(token));

  const requiredTerms: string[] = [];
  const excludedTerms: string[] = [];
  const optionalTerms: string[] = [];

  for (const token of tokens) {
    if (token.startsWith('+') && token.length > 1) {
      requiredTerms.push(token.slice(1));
      continue;
    }
    if (token.startsWith('-') && token.length > 1) {
      excludedTerms.push(token.slice(1));
      continue;
    }
    optionalTerms.push(token);
  }

  return { requiredTerms, excludedTerms, optionalTerms };
}

export function normalizeSearchableText(value: string) {
  return normalizeText(value);
}
