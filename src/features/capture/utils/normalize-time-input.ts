export function normalizeTimeInput(raw: string) {
  let next = '';
  let hasDigit = false;
  for (const char of raw) {
    if (/[0-9]/.test(char)) {
      next += char;
      hasDigit = true;
      continue;
    }
    if (char === ':') {
      if (!hasDigit) {
        continue;
      }
      next += ':';
      continue;
    }
    if (/[A-Za-zÀ-ÖØ-öø-ÿ]/.test(char)) {
      continue;
    }
    if (!hasDigit) {
      continue;
    }
    next += ':';
  }

  const collapsed = next.replace(/:{2,}/g, ':').replace(/^:+/, '');
  const segments = collapsed.split(':').slice(0, 3);
  return segments.join(':');
}
