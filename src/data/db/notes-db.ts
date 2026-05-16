import * as SQLite from 'expo-sqlite';

export type PersistedNote = {
  id: string;
  artist: string;
  album: string;
  title: string;
  genre: string;
  startTime: string;
  endTime: string;
  description: string;
  trackNumber: string;
  duration: string;
  tempo: string;
  label: string;
  year: string;
  isCompilation: boolean;
  isMix: boolean;
  comments: string;
  createdAt: number;
  /** `null` until the first successful edit after creation. */
  updatedAt: number | null;
};

export type NewNoteInput = Omit<PersistedNote, 'id' | 'createdAt' | 'updatedAt'>;
export type ImportNoteInput = NewNoteInput & {
  id: string;
  createdAt: number;
  updatedAt: number | null;
  isFavorite: boolean;
};
export type NotesDatabaseStats = {
  totalNotes: number;
  totalFavorites: number;
  distinctArtists: number;
  distinctAlbums: number;
  distinctTitles: number;
  distinctGenres: number;
  oldestNoteAt: number | null;
  newestNoteAt: number | null;
};

export type CleanNotesDatabaseResult = {
  integrityOk: true;
  orphanedFavoritesRemoved: number;
};

export type CaptureAutocompleteValues = {
  artists: string[];
  albums: string[];
  titles: string[];
  genres: string[];
  labels: string[];
};

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;
let initialized = false;

/** Local DB file. Bump when breaking schema pre-release (no migrations; old file is abandoned). */
const NOTES_DB_FILE_NAME = 'sparkae-notes-v2.db';

const UUID_V4_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isValidNoteUuid(value: string) {
  return UUID_V4_RE.test(value.trim());
}

export function newNoteUuid() {
  const gen = globalThis.crypto?.randomUUID;
  if (typeof gen === 'function') {
    return gen.call(globalThis.crypto);
  }
  return `xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx`.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

async function getDb() {
  if (!dbPromise) {
    dbPromise = SQLite.openDatabaseAsync(NOTES_DB_FILE_NAME);
  }
  return dbPromise;
}

export async function initNotesDb() {
  if (initialized) {
    return;
  }
  const db = await getDb();
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS notes (
      id TEXT PRIMARY KEY NOT NULL,
      artist TEXT NOT NULL,
      album TEXT NOT NULL,
      title TEXT NOT NULL,
      genre TEXT NOT NULL,
      start_time TEXT NOT NULL,
      end_time TEXT NOT NULL,
      description TEXT NOT NULL,
      track_number TEXT NOT NULL DEFAULT '',
      duration TEXT NOT NULL DEFAULT '',
      tempo TEXT NOT NULL DEFAULT '',
      label TEXT NOT NULL DEFAULT '',
      year TEXT NOT NULL DEFAULT '',
      is_compilation INTEGER NOT NULL DEFAULT 0,
      is_mix INTEGER NOT NULL DEFAULT 0,
      comments TEXT NOT NULL DEFAULT '',
      created_at INTEGER NOT NULL,
      updated_at INTEGER
    );

    CREATE INDEX IF NOT EXISTS idx_notes_created_at ON notes(created_at DESC);
    CREATE TABLE IF NOT EXISTS favorite_notes (
      note_id TEXT PRIMARY KEY NOT NULL,
      created_at INTEGER NOT NULL
    );
  `);
  initialized = true;
}

export async function insertNote(note: NewNoteInput) {
  await initNotesDb();
  const db = await getDb();
  const now = Date.now();
  const id = newNoteUuid();

  await db.runAsync(
    `INSERT INTO notes (
      id, artist, album, title, genre, start_time, end_time, description,
      track_number, duration, tempo, label, year, is_compilation, is_mix,
      comments, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      note.artist,
      note.album,
      note.title,
      note.genre,
      note.startTime,
      note.endTime,
      note.description,
      note.trackNumber,
      note.duration,
      note.tempo,
      note.label,
      note.year,
      note.isCompilation ? 1 : 0,
      note.isMix ? 1 : 0,
      note.comments,
      now,
      null,
    ]
  );
}

export async function importNotesStrictFromRows(notes: ImportNoteInput[]) {
  await initNotesDb();
  const db = await getDb();
  const now = Date.now();

  try {
    await db.execAsync('BEGIN TRANSACTION;');
    for (const note of notes) {
      await db.runAsync(
        `INSERT INTO notes (
          id, artist, album, title, genre, start_time, end_time, description,
          track_number, duration, tempo, label, year, is_compilation, is_mix,
          comments, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
          artist = excluded.artist,
          album = excluded.album,
          title = excluded.title,
          genre = excluded.genre,
          start_time = excluded.start_time,
          end_time = excluded.end_time,
          description = excluded.description,
          track_number = excluded.track_number,
          duration = excluded.duration,
          tempo = excluded.tempo,
          label = excluded.label,
          year = excluded.year,
          is_compilation = excluded.is_compilation,
          is_mix = excluded.is_mix,
          comments = excluded.comments,
          created_at = excluded.created_at,
          updated_at = excluded.updated_at`,
        [
          note.id,
          note.artist,
          note.album,
          note.title,
          note.genre,
          note.startTime,
          note.endTime,
          note.description,
          note.trackNumber,
          note.duration,
          note.tempo,
          note.label,
          note.year,
          note.isCompilation ? 1 : 0,
          note.isMix ? 1 : 0,
          note.comments,
          note.createdAt,
          note.updatedAt,
        ]
      );
      await db.runAsync(`DELETE FROM favorite_notes WHERE note_id = ?`, [note.id]);
      if (note.isFavorite) {
        await db.runAsync(`INSERT OR REPLACE INTO favorite_notes (note_id, created_at) VALUES (?, ?)`, [
          note.id,
          now,
        ]);
      }
    }
    await db.execAsync('COMMIT;');
  } catch (error) {
    await db.execAsync('ROLLBACK;');
    throw error;
  }
}

export async function clearAllNotes() {
  await initNotesDb();
  const db = await getDb();
  await db.runAsync('DELETE FROM favorite_notes');
  await db.runAsync('DELETE FROM notes');
}

export async function getNoteById(id: string): Promise<PersistedNote | null> {
  await initNotesDb();
  const db = await getDb();
  const row = await db.getFirstAsync<NoteRow>(`SELECT * FROM notes WHERE id = ? LIMIT 1`, [id]);
  if (!row) {
    return null;
  }
  return {
    id: row.id,
    artist: row.artist,
    album: row.album,
    title: row.title,
    genre: row.genre,
    startTime: row.start_time,
    endTime: row.end_time,
    description: row.description,
    trackNumber: row.track_number,
    duration: row.duration,
    tempo: row.tempo,
    label: row.label,
    year: row.year,
    isCompilation: row.is_compilation === 1,
    isMix: row.is_mix === 1,
    comments: row.comments,
    createdAt: row.created_at,
    updatedAt: row.updated_at == null ? null : row.updated_at,
  };
}

export async function updateNoteById(id: string, note: NewNoteInput): Promise<boolean> {
  await initNotesDb();
  const db = await getDb();
  const now = Date.now();
  const result = await db.runAsync(
    `UPDATE notes SET
      artist = ?,
      album = ?,
      title = ?,
      genre = ?,
      start_time = ?,
      end_time = ?,
      description = ?,
      track_number = ?,
      duration = ?,
      tempo = ?,
      label = ?,
      year = ?,
      is_compilation = ?,
      is_mix = ?,
      comments = ?,
      updated_at = ?
    WHERE id = ?`,
    [
      note.artist,
      note.album,
      note.title,
      note.genre,
      note.startTime,
      note.endTime,
      note.description,
      note.trackNumber,
      note.duration,
      note.tempo,
      note.label,
      note.year,
      note.isCompilation ? 1 : 0,
      note.isMix ? 1 : 0,
      note.comments,
      now,
      id,
    ]
  );
  return (result.changes ?? 0) > 0;
}

export async function deleteNoteById(id: string) {
  await initNotesDb();
  const db = await getDb();
  await db.runAsync(`DELETE FROM favorite_notes WHERE note_id = ?`, [id]);
  await db.runAsync(`DELETE FROM notes WHERE id = ?`, [id]);
}

export async function listFavoriteNoteIds(): Promise<string[]> {
  await initNotesDb();
  const db = await getDb();
  const rows = await db.getAllAsync<{ note_id: string }>(
    `SELECT note_id FROM favorite_notes ORDER BY created_at DESC`
  );
  return rows.map((row) => row.note_id);
}

export async function setNoteFavoriteStatus(noteId: string, isFavorite: boolean) {
  await initNotesDb();
  const db = await getDb();
  if (isFavorite) {
    await db.runAsync(
      `INSERT OR REPLACE INTO favorite_notes (note_id, created_at) VALUES (?, ?)`,
      [noteId, Date.now()]
    );
    return;
  }
  await db.runAsync(`DELETE FROM favorite_notes WHERE note_id = ?`, [noteId]);
}

export async function clearAllFavorites() {
  await initNotesDb();
  const db = await getDb();
  await db.runAsync('DELETE FROM favorite_notes');
}

export async function cleanNotesDatabase(): Promise<CleanNotesDatabaseResult> {
  await initNotesDb();
  const db = await getDb();

  await db.execAsync('BEGIN IMMEDIATE;');
  try {
    const integrityRows = await db.getAllAsync<{ integrity_check: string }>('PRAGMA integrity_check;');
    const integrityOk =
      integrityRows.length === 1 && integrityRows[0]?.integrity_check?.toLowerCase() === 'ok';
    if (!integrityOk) {
      throw new Error('Database integrity check failed.');
    }

    const countRow = await db.getFirstAsync<{ count: number }>(
      `SELECT COUNT(*) AS count FROM favorite_notes WHERE note_id NOT IN (SELECT id FROM notes)`
    );
    const orphanedFavoritesRemoved = countRow?.count ?? 0;

    if (orphanedFavoritesRemoved > 0) {
      await db.runAsync(`DELETE FROM favorite_notes WHERE note_id NOT IN (SELECT id FROM notes)`);
    }

    await db.execAsync('COMMIT;');

    if (orphanedFavoritesRemoved > 0) {
      await db.execAsync('VACUUM;');
    }
    await db.execAsync('PRAGMA optimize;');

    return { integrityOk: true, orphanedFavoritesRemoved };
  } catch (error) {
    await db.execAsync('ROLLBACK;');
    throw error;
  }
}

export async function resetNotesDatabase() {
  const db = await getDb();
  await db.execAsync(`
    DROP TABLE IF EXISTS favorite_notes;
    DROP TABLE IF EXISTS notes;
  `);
  initialized = false;
  await initNotesDb();
}

type NoteRow = {
  id: string;
  artist: string;
  album: string;
  title: string;
  genre: string;
  start_time: string;
  end_time: string;
  description: string;
  track_number: string;
  duration: string;
  tempo: string;
  label: string;
  year: string;
  is_compilation: number;
  is_mix: number;
  comments: string;
  created_at: number;
  updated_at: number | null;
};

export async function listNotes(limit = 50): Promise<PersistedNote[]> {
  await initNotesDb();
  const db = await getDb();
  const rows = await db.getAllAsync<NoteRow>(
    `SELECT * FROM notes ORDER BY created_at DESC LIMIT ?`,
    [limit]
  );

  return rows.map((row) => ({
    id: row.id,
    artist: row.artist,
    album: row.album,
    title: row.title,
    genre: row.genre,
    startTime: row.start_time,
    endTime: row.end_time,
    description: row.description,
    trackNumber: row.track_number,
    duration: row.duration,
    tempo: row.tempo,
    label: row.label,
    year: row.year,
    isCompilation: row.is_compilation === 1,
    isMix: row.is_mix === 1,
    comments: row.comments,
    createdAt: row.created_at,
    updatedAt: row.updated_at == null ? null : row.updated_at,
  }));
}

export async function listAllNotes(): Promise<PersistedNote[]> {
  await initNotesDb();
  const db = await getDb();
  const rows = await db.getAllAsync<NoteRow>(`SELECT * FROM notes ORDER BY created_at DESC`);

  return rows.map((row) => ({
    id: row.id,
    artist: row.artist,
    album: row.album,
    title: row.title,
    genre: row.genre,
    startTime: row.start_time,
    endTime: row.end_time,
    description: row.description,
    trackNumber: row.track_number,
    duration: row.duration,
    tempo: row.tempo,
    label: row.label,
    year: row.year,
    isCompilation: row.is_compilation === 1,
    isMix: row.is_mix === 1,
    comments: row.comments,
    createdAt: row.created_at,
    updatedAt: row.updated_at == null ? null : row.updated_at,
  }));
}

type StatsRow = {
  total_notes: number;
  total_favorites: number;
  distinct_artists: number;
  distinct_albums: number;
  distinct_titles: number;
  distinct_genres: number;
  oldest_note_at: number | null;
  newest_note_at: number | null;
};

export async function getNotesDatabaseStats(): Promise<NotesDatabaseStats> {
  await initNotesDb();
  const db = await getDb();
  const row = await db.getFirstAsync<StatsRow>(`
    SELECT
      COUNT(*) AS total_notes,
      (SELECT COUNT(*) FROM favorite_notes) AS total_favorites,
      COUNT(DISTINCT artist) AS distinct_artists,
      COUNT(DISTINCT album) AS distinct_albums,
      COUNT(DISTINCT title) AS distinct_titles,
      COUNT(DISTINCT genre) AS distinct_genres,
      MIN(created_at) AS oldest_note_at,
      MAX(created_at) AS newest_note_at
    FROM notes
  `);

  return {
    totalNotes: row?.total_notes ?? 0,
    totalFavorites: row?.total_favorites ?? 0,
    distinctArtists: row?.distinct_artists ?? 0,
    distinctAlbums: row?.distinct_albums ?? 0,
    distinctTitles: row?.distinct_titles ?? 0,
    distinctGenres: row?.distinct_genres ?? 0,
    oldestNoteAt: row?.oldest_note_at ?? null,
    newestNoteAt: row?.newest_note_at ?? null,
  };
}

export async function getCaptureAutocompleteValues(): Promise<CaptureAutocompleteValues> {
  await initNotesDb();
  const db = await getDb();

  const [artists, albums, titles, genres, labels] = await Promise.all([
    db.getAllAsync<{ value: string }>(
      `SELECT DISTINCT artist AS value FROM notes WHERE TRIM(artist) != '' ORDER BY artist COLLATE NOCASE`
    ),
    db.getAllAsync<{ value: string }>(
      `SELECT DISTINCT album AS value FROM notes WHERE TRIM(album) != '' ORDER BY album COLLATE NOCASE`
    ),
    db.getAllAsync<{ value: string }>(
      `SELECT DISTINCT title AS value FROM notes WHERE TRIM(title) != '' ORDER BY title COLLATE NOCASE`
    ),
    db.getAllAsync<{ value: string }>(
      `SELECT DISTINCT genre AS value FROM notes WHERE TRIM(genre) != '' ORDER BY genre COLLATE NOCASE`
    ),
    db.getAllAsync<{ value: string }>(
      `SELECT DISTINCT label AS value FROM notes WHERE TRIM(label) != '' ORDER BY label COLLATE NOCASE`
    ),
  ]);

  return {
    artists: artists.map((row) => row.value),
    albums: albums.map((row) => row.value),
    titles: titles.map((row) => row.value),
    genres: genres.map((row) => row.value),
    labels: labels.map((row) => row.value),
  };
}
