type NavigationSource = 'home' | 'search';

type NoteNavigationSession = {
  source: NavigationSource;
  ids: string[];
  originId: string;
  query?: string;
  createdAt: number;
};

const sessions = new Map<string, NoteNavigationSession>();
const MAX_SESSIONS = 30;

function pruneSessions() {
  if (sessions.size <= MAX_SESSIONS) {
    return;
  }
  const ordered = [...sessions.entries()].sort((a, b) => a[1].createdAt - b[1].createdAt);
  const toDelete = ordered.slice(0, ordered.length - MAX_SESSIONS);
  toDelete.forEach(([key]) => sessions.delete(key));
}

export function createNoteNavigationSession(input: {
  source: NavigationSource;
  ids: string[];
  originId: string;
  query?: string;
}) {
  const sessionId = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  sessions.set(sessionId, {
    source: input.source,
    ids: input.ids,
    originId: input.originId,
    query: input.query,
    createdAt: Date.now(),
  });
  pruneSessions();
  return sessionId;
}

export function getNoteNavigationSession(sessionId: string | undefined) {
  if (!sessionId) {
    return null;
  }
  return sessions.get(sessionId) ?? null;
}
