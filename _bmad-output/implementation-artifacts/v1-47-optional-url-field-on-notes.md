# Story V1.47 - Optional URL field on notes (capture, detail, search, CSV, help)

## Status

ready-for-dev

## Why this story now

Producers often want to anchor a note to an **external reference**: a YouTube/Vimeo/Dailymotion excerpt, or a listening link (Spotify, Deezer, Bandcamp, SoundCloud, etc.). Today only **Comment** holds free text; a dedicated **URL** field keeps links structured, searchable, and documented without mixing them with session notes in Comment.

## User Story

As a producer capturing or editing a note,  
I want an optional **Link** field (**Lien** in French) in **Optional info**, placed **just before Comment**,  
so I can store a web link to the source material (video or audio platform) and open it from the app when needed.

## Scope

### Data model & persistence

1. Add optional string field `url` on notes end-to-end:
   - `CaptureFormValues` / `INITIAL_CAPTURE_VALUES` / `hasOptionalCaptureDetails`
   - `PersistedNote`, `NewNoteInput`, insert/update/select in `notes-db.ts`
   - SQLite column `url TEXT NOT NULL DEFAULT ''` on `notes` table
2. **Schema bump (pre-release policy):** increment local DB file name (e.g. `sparkae-notes-v2.db` → `sparkae-notes-v3.db`). **No legacy migration or backward-compatibility code** — app not yet distributed; abandoning the previous DB file is acceptable.
3. **CSV round-trip:** add `url` column to strict headers and import/export; position **before** `comments` in header order. Update all fixtures under `tests/fixtures/csv/`.
4. Wire through capture save/edit paths (`capture-screen.tsx`, edit flow if separate), `recent-notes-store` free-text index, and any note mapping helpers.

### Capture & edit UI

1. **Field order** inside **Optional info** collapsible (after Grouping, before Comment):
   - … → Year → Grouping (Compilation / Mix) → **Link** → **Comment**
2. **UI labels (locked):** i18n `app-en.ts` / `app-fr.ts`:
   - EN: **Link**
   - FR: **Lien**
   - Internal field/property name remains `url` in code, DB, and CSV column header.
   - Placeholder examples hinting at use cases (video + streaming), e.g. EN: `https://… (YouTube, Spotify, Bandcamp…)` / FR equivalent with accents.
3. **Save normalization (locked):** `trim()` only on save; **do not** auto-prefix `https://`.
4. `TextInput`: `keyboardType="url"`, `autoCapitalize="none"`, `autoCorrect={false}`, `textContentType="URL"` where supported.
5. Field is **optional** — never blocks save when empty.
6. **Validation when non-empty:** accept only `http://` or `https://` URLs after trim; show field-level error using existing capture error pattern (lenient but safe check; allow query strings and paths). No hostname whitelist.
7. Reuse existing capture form patterns: `Field` component, focus restore ids, blur/touched if applicable.

### Note detail (read)

1. Display **Link** / **Lien** in **Optional details** section, **before Comment**, same order as capture.
2. **Empty value (locked):** always show the row with **`—`** (same as other optional fields via `formatValue`).
3. **Non-empty value (locked):** show as a **tappable link**; on press call `Linking.openURL` (after trim). The OS resolves the target: mobile browser and/or **installed native app** (e.g. YouTube, Spotify) when the URL supports universal links / app links — **no custom per-platform SDK or URL rewriting** in Sparkae.
4. Do **not** embed in-app WebView or media players in this story.
5. **Edit mode:** same field and validation as capture (label Link / Lien).

### Search

1. Include `url` in plain-text / token search corpus (same normalization as other string fields).
2. Add structured filter field `url` with aliases **`w:`** (short) and **`web:`** (long) — locked.
3. Update Help **Search for Notes → Filters → OPTIONAL INFO** field list in `content-en.ts` and `content-fr.ts`.

### Help documentation (FR + EN)

Update `src/i18n/help/content-en.ts` and `content-fr.ts` (and `types.ts` only if structure changes):

1. **Capture Notes → Optional info** (`subsections.optionalDetails`):
   - List **Link** / **Lien** among optional fields (track number, duration, tempo, label, year, grouping, link, comment).
   - Short paragraph: **web links** to reference material — examples: YouTube, Vimeo, Dailymotion; Spotify, Deezer, Bandcamp, SoundCloud (illustrative).
   - Clarify **Link vs Comment**: link = external reference (open from detail); comment = free context (gear, session notes) — not the musical event description.
   - Mention that tapping the link on the note detail screen opens the system browser or the relevant app if installed.
2. **About Sparkae → Capture intro** optional-details bullet: mention **Link** / **Lien** where optional fields are summarized.
3. **Search → Filters → OPTIONAL INFO** `tagGroups`: insert `url` before `comments`; glossary labels **Link** (EN) / **Lien** (FR).
4. Help filter docs: document aliases **`w:`** and **`web:`** (via filter reference table).

No change to “Coming soon” placeholders; keep tone factual and producer-oriented (V1.43 style).

### Planning contract sync

Update `_bmad-output/planning-artifacts/implementation-contract-v1-capture.md` optional field order:

`… Year → Grouping → Link (field url) → Comments`

## Out of scope

- In-app preview, oEmbed, or custom per-platform URL rewriting / SDK integration (rely on OS `Linking.openURL` only).
- Auto-fetching metadata from URLs.
- Native OS share sheet from detail (epic 4.2 / V1.22 deferred).
- QR codes or multiple URLs per note.
- Autocomplete on URL field.
- Changing required-field set or Comment semantics beyond documentation.

## Acceptance Criteria

1. **Capture / Edit:** Optional info shows **Link** / **Lien** immediately **above** Comment; empty `url` does not block save.
2. **Labels:** EN **Link**, FR **Lien** (all capture, detail, and help user-facing strings).
3. **Validation:** Non-empty value must be `http://` or `https://` after trim; invalid value shows field error and blocks save. No auto `https://` prefix on save.
4. **Persistence:** Saved note round-trips `url` through SQLite; DB bump with **no** legacy migration code.
5. **Detail:** Link row before Comment; empty shows **`—`**; non-empty is tappable and opens via `Linking.openURL` (browser or installed app per OS).
6. **Search:** Plain search matches URL text; structured filters **`url:value`** and **`u:value`** work like `comments`.
7. **CSV:** Export/import includes `url` column; strict fixtures updated; re-import preserves value.
8. **Help:** FR/EN updated (Optional info, Search filters, About capture summary); user-facing **Link** / **Lien**.
9. `npm run lint` passes; relevant unit tests added or updated.

## Minimum Test Plan

- Capture: save note with YouTube + Spotify-style URLs; reopen in edit — values preserved.
- Capture: invalid URL (`not a link`) → error; clear URL → save succeeds.
- Detail: empty link row shows `—`; tap Spotify/YouTube HTTPS URL → native app if installed, else browser (device).
- Search: free text fragment from URL finds note; `url:spotify` or `u:bandcamp` filter finds note.
- CSV: export note with URL → re-import → same URL on same id.
- Help: Optional info mentions Link/Lien, tap-to-open behavior, and `u:` / `url:` filters; switch FR/EN.
- Regression: Comment field still last in optional block; required fields unchanged.

## Dependencies

- **V1.3 / V1.4** — Capture form patterns.
- **V1.7** — Note detail / edit.
- **V1.25** — Structured search (extend field set).
- **V1.35** — CSV strict headers (extend column set).
- **V1.43 / V1.45** — Help capture accordions (content update only).

## Dev Notes

### Touch list (expected)

| Area | Files (indicative) |
|------|-------------------|
| Schema / DB | `src/data/db/notes-db.ts` |
| Capture | `src/features/capture/validation/capture-schema.ts`, `capture-form.tsx`, `capture-screen.tsx`, `use-capture-form.ts` |
| Detail | `src/features/notes/screens/note-detail-screen.tsx` |
| Search | `src/features/search/services/query-parser.ts`, `use-search.ts` |
| CSV | `csv-import.ts`, `csv-export.ts`, `tests/fixtures/csv/*` |
| i18n app | `src/i18n/locales/app-en.ts`, `app-fr.ts` |
| i18n help | `src/i18n/help/content-en.ts`, `content-fr.ts`, `types.ts` if needed |
| Contract | `_bmad-output/planning-artifacts/implementation-contract-v1-capture.md` |
| Tests | capture validation, csv import, query-parser tests if present |

### Locked product decisions (2026-05-18)

| Topic | Decision |
|-------|----------|
| UI labels | EN **Web Link**, FR **Lien Web** (code/DB/CSV column: `url`) |
| Empty link on detail | Show **`—`** |
| Save normalization | **Trim only**; never auto-prefix `https://` |
| Search filter aliases | **`w:`** and **`web:`** |
| Open link | Tappable on detail; **`Linking.openURL`** → OS picks browser or installed app (YouTube, Spotify, etc.) |
| Legacy data | **No** migration / backward-compat code (app not distributed) |
| DB file | `sparkae-notes-v3.db` (increment from current) |

### Product copy hints

- FR optionalDetails: **Lien** (référence externe) vs **Commentaire** (contexte libre).
- EN: **Link** vs **Comment**.
- Do not promise in-app playback; link opens when user taps and device can resolve the URL.

## References

- `src/features/capture/components/capture-form.tsx` — optional block order (Comment currently last).
- `src/features/capture/validation/capture-schema.ts` — `hasOptionalCaptureDetails`, validation.
- `src/data/db/notes-db.ts` — `PersistedNote`, schema bump pattern.
- `src/i18n/help/content-fr.ts` / `content-en.ts` — `captureNotes.subsections.optionalDetails`, `searchForNotes.subsections.filters.tagGroups`.
- `_bmad-output/planning-artifacts/implementation-contract-v1-capture.md` — optional field order contract.
- `v1-35-csv-round-trip-stable-note-id-and-timestamps.md` — CSV column changes.
- `v1-43-help-capture-accordion-documentation.md` — Help tone and structure.

## Dev Agent Record

### Agent Model Used

_(filled at implementation)_

### Completion Notes List

_(filled at implementation)_

### File List

_(filled at implementation)_
