import { File, Paths } from 'expo-file-system';
import { useSyncExternalStore } from 'react';

const HISTORY_FILE_NAME = 'search-query-history.json';
const MAX_HISTORY_ITEMS = 12;

type SearchQueryHistoryState = {
  entries: string[];
  isHydrated: boolean;
};

const historyFile = new File(Paths.document, HISTORY_FILE_NAME);

let state: SearchQueryHistoryState = {
  entries: [],
  isHydrated: false,
};
const listeners = new Set<() => void>();
let hydratePromise: Promise<void> | null = null;

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return state;
}

function normalizeHistoryEntry(rawValue: string) {
  return rawValue.trim().replace(/\s+/g, ' ');
}

function mergeHistoryEntry(entries: string[], query: string) {
  const normalizedQuery = normalizeHistoryEntry(query);
  if (!normalizedQuery) {
    return entries;
  }
  const withoutDuplicates = entries.filter(
    (entry) => normalizeHistoryEntry(entry).toLowerCase() !== normalizedQuery.toLowerCase()
  );
  return [normalizedQuery, ...withoutDuplicates].slice(0, MAX_HISTORY_ITEMS);
}

async function persistEntries(entries: string[]) {
  await historyFile.write(JSON.stringify({ entries }));
}

async function hydrateSearchQueryHistory() {
  if (hydratePromise) {
    return hydratePromise;
  }
  hydratePromise = (async () => {
    try {
      if (historyFile.exists) {
        const raw = await historyFile.text();
        const parsed = JSON.parse(raw) as { entries?: string[] };
        if (Array.isArray(parsed.entries)) {
          const validEntries = parsed.entries
            .filter((entry): entry is string => typeof entry === 'string')
            .map((entry) => normalizeHistoryEntry(entry))
            .filter(Boolean)
            .slice(0, MAX_HISTORY_ITEMS);
          state = {
            ...state,
            entries: validEntries,
          };
        }
      }
    } catch {
      // Keep empty history when hydration fails.
    } finally {
      if (!state.isHydrated) {
        state = { ...state, isHydrated: true };
      }
      emit();
    }
  })();
  return hydratePromise;
}

export function saveSearchQueryToHistory(query: string) {
  const nextEntries = mergeHistoryEntry(state.entries, query);
  if (nextEntries === state.entries) {
    return;
  }
  state = { ...state, entries: nextEntries };
  emit();
  void Promise.resolve(persistEntries(nextEntries)).catch(() => {
    // Keep UX responsive even if persistence fails.
  });
}

export function clearSearchQueryHistory() {
  if (state.entries.length === 0) {
    return;
  }
  state = { ...state, entries: [] };
  emit();
  void Promise.resolve(persistEntries([])).catch(() => {
    // Keep UX responsive even if persistence fails.
  });
}

export function removeSearchQueryFromHistory(query: string) {
  const normalizedQuery = normalizeHistoryEntry(query).toLowerCase();
  if (!normalizedQuery) {
    return;
  }
  const nextEntries = state.entries.filter(
    (entry) => normalizeHistoryEntry(entry).toLowerCase() !== normalizedQuery
  );
  if (nextEntries.length === state.entries.length) {
    return;
  }
  state = { ...state, entries: nextEntries };
  emit();
  void Promise.resolve(persistEntries(nextEntries)).catch(() => {
    // Keep UX responsive even if persistence fails.
  });
}

export function useSearchQueryHistory() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  return snapshot.entries;
}

export function useSearchQueryHistoryHydrated() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  return snapshot.isHydrated;
}

void hydrateSearchQueryHistory();
