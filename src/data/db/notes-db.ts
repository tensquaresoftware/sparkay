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
  updatedAt: number;
};

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;
let initialized = false;

async function getDb() {
  if (!dbPromise) {
    dbPromise = SQLite.openDatabaseAsync('sparkae.db');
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
      updated_at INTEGER NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_notes_created_at ON notes(created_at DESC);
  `);
  initialized = true;
}

export async function insertNote(note: Omit<PersistedNote, 'id' | 'createdAt' | 'updatedAt'>) {
  await initNotesDb();
  const db = await getDb();
  const now = Date.now();
  const id = `${now}-${Math.random().toString(16).slice(2)}`;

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
      now,
    ]
  );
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
  updated_at: number;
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
    updatedAt: row.updated_at,
  }));
}
