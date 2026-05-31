# Deferred Work

Parking lot for polish and follow-ups that are out of scope for the story that surfaced them. Not separate user stories unless promoted.

## Deferred from: code review of v1-27-optimize-search-performance-on-large-datasets (2026-05-12)

### Empty-state copy in `ResultsList` (closed on Home)

- **Issue:** When `notes.length === 0`, the component always showed search-oriented copy even when `variant="recent"` on Home.
- **Fix (2026-05-16):** `variant="recent"` now shows a library-empty message (`No recent notes`, capture / System > Database import). Search empty state unchanged. i18n keys still deferred to **V1.26**.
- **Status:** Closed for Home; search copy remains English hardcoded until V1.26.

### Date/time labels and captions (still open; code changed since review)

- **Original review note:** Fixed `en-GB` via `toLocaleDateString` in `recent-notes-store.ts` — **no longer in the codebase** (removed during V1.27).
- **Current behavior:** Shared formatter `src/shared/utils/format-note-date.ts` outputs `YYYY-MM-DD at HH:mm` (24h, English `" at "`). English captions are hardcoded in `recent-notes-store.ts` (`Note created on` / `Note updated on`) and note detail (`Created on`, `Updated on`, `Never`, etc.).
- **Target:** **V1.26** — locale-aware formatting (e.g. `Intl.DateTimeFormat`) and translation keys for labels and separators.
- **Status:** Open (same intent as review deferral; file/line references updated 2026-05-16).

### CSV import preflight loading all notes (closed / obsolete)

- **Original review note:** Preflight loaded every existing note for duplicate detection (`tools-screen.tsx`).
- **Current behavior:** Import lives on `system-database-screen.tsx`; preflight validates the CSV and in-file duplicates only (`validateCsvForStrictImport`, `collectCsvDuplicateErrors`). DB insert uses `ON CONFLICT(id) DO UPDATE` in `importNotesStrictFromRows` — no full-table scan for preflight.
- **Status:** Closed 2026-05-16 — no action unless a new scalability requirement appears (e.g. explicit conflict reporting without upsert).

## Platform parity (when Android device available)

- **V1.25b** — **Done** 2026-05-31 on Samsung Galaxy A16 (Android 16, One UI 8.0). See story completion notes for Android UI follow-ups (header titles, Home slogan truncation, Capture keyboard scroll).

## Android UI follow-ups (from V1.25b QA, 2026-05-31)

**Closed** 2026-05-31 — verified on Samsung Galaxy A16 (Android 16, One UI 8.0) by Guillaume:

- **Header title size** — OK at default system font scale (Home, Search, Note, System).
- **Home slogan truncation** — OK at enlarged system font scale (FR + EN full text).
- **Capture keyboard scroll** — OK at enlarged system font scale (Start Time focus scroll).
