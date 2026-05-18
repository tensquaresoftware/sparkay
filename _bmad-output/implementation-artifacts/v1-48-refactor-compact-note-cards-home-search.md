# Story V1.48 - Refactor compact note cards (Home recent + Search results)

## Status

done

## Why this story now

The compact note list (`ResultsList`) still uses a **label / value** layout in the title band (artist only) and repeats **Album**, **Title**, and **Genre** in the body. That wastes horizontal space and duplicates information already available on the note detail screen. A validated HTML mockup (**proposal v2**) shows a clearer pattern: **double-height title band** (artist + title) and a **3-line description excerpt**, which matches how producers scan Home and Search.

## User Story

As a producer browsing **Recent notes** on Home or **Search results**,  
I want each card to show **artist**, **title**, a **short description excerpt**, and **when the note was created or last updated**,  
so I can recognize and compare notes quickly without reading full metadata rows.

## Scope

### Shared component: `ResultsList`

Applies to both variants: `variant="recent"` (Home) and `variant="matching"` (Search). Pagination, infinite scroll, favorites, origin hand marker, and empty states remain unchanged unless layout requires minor spacing tweaks.

### Title band (bandeau — formerly “title bar”)

Replace the current single-row artist label/value band with a **two-line band** (~double the previous band height):

| Row | Content | Typography | Overflow |
|-----|---------|------------|----------|
| **Top** | `note.artist` (trimmed) | **Bold**, same family as today’s band text | `numberOfLines={1}`, `ellipsizeMode="tail"` |
| **Bottom** | `note.noteTitle` (trimmed) | **Normal** weight (not bold) | `numberOfLines={1}`, `ellipsizeMode="tail"` |

- **No** “Artist” / “Title” column labels in the band.
- **Right side** (unchanged behavior): favorite heart; on Search, **hand-left** icon when `note.id === focusedNoteId`.
- **Colors**: keep existing `cardPalette` band / text rules for `recent` (light + dark) and `matching` (main color).
- If artist or title is empty after trim (data edge case), show **`—`** for that line only (same `t('common.emDash')` pattern as today for missing EMI on other screens).

### Body: description excerpt

1. Display `note.description` (trimmed) below the band.
2. **Exactly 3 lines**, **fixed block height** (all cards align whether the text is short or long).
3. Long text: truncate with **ellipsis** (`numberOfLines={3}`, `ellipsizeMode="tail"`).
4. **No** `emDash` fallback when description is empty: capture requires a non-empty description; list should show trimmed text only. If trim yields empty (e.g. bad import), show an **empty 3-line block** (no fake “empty field” dash).
5. User may still type `—` as real description content — display as-is.

### Footer: date caption

- **Unchanged** semantics from **V1.36**: `formatListDateCaption` — created vs updated line at bottom of card.
- Styling: keep current caption / secondary text colors per variant.

### Remove from compact cards

- **Album** and **Genre** rows (and their list labels).
- **Title** row in the body (title moves to band bottom line).
- **Artist** label in the band (artist value only on top line).

### i18n cleanup (in scope)

Remove unused list label keys if nothing else references them:

- `search.list.artist`, `search.list.album`, `search.list.title`, `search.list.genre` from `app-en.ts` / `app-fr.ts`.

Keep: `search.list.noteCreatedOn`, `search.list.noteUpdatedOn`, pagination / empty / truncated / loadMore strings.

### Visual reference (locked)

Implement to match:

`_bmad-output/planning-artifacts/ui-preview.html` — section **Cartes compactes — proposition v2** (`#compact-note-cards-v2`).

Update that mockup’s ASC / empty-description example to a **real short description** when touching the HTML (optional polish in same PR).

### Optional doc sync (same PR if cheap)

- `planning-artifacts/ux-design-specification.md` — `UX-033` / compact list: artist + title in band, 3-line description, no album/genre in list.

## Out of scope

- Note **detail** screen layout or field order.
- Capture form or validation (description remains required on save).
- Search ranking, filters, query parser, CSV.
- Help screen content (no user-facing “list layout” docs required for V1).
- Changing pagination page size, infinite render limits, or favorite behavior.
- Showing album/genre in compact list “on tap” or expandable rows.

## Acceptance Criteria

1. **Home (recent)** and **Search (matching)** cards use the **two-line title band** (bold artist, normal title) with per-line ellipsis; no label columns in the band.
2. **Body** shows description on **3 lines** with **fixed height** and tail ellipsis when text overflows.
3. **Album** and **Genre** (and old body **Title** / band **Artist** label rows) are **not** shown on compact cards.
4. **Date** footer still follows V1.36 (created vs updated).
5. **Favorite** and **origin hand** (Search, focused note) behave as before.
6. **Description** never uses `emDash` as a stand-in for “empty”; empty trim → empty block only.
7. Light/dark **recent** and **matching** palettes match current tokens (no regressions on band/caption contrast).
8. `npm run lint` passes; manual check on iOS (and Android if available) for long artist/title/description.

## Minimum Test Plan

- **Home**: several recent notes — short vs long description; long artist/title truncated with `…`.
- **Search**: orange matching cards; hand icon on note opened from result; heart toggle.
- **Never edited** note: “Note created on …”; **edited** note: “Note updated on …”.
- **Dark mode** recent cards: band + description + caption readable.
- **Regression**: tap card → detail; pagination (3 per page) and infinite scroll still work; empty recent / empty search unchanged.

## Dependencies

- **V1.36** — list date caption rules (behavior preserved).
- **V1.12** — pagination / display mode (unchanged).
- **V1.40 / V1.41** — note card color tokens (reuse, adjust layout only).
- `RecentNote` already includes `description` from home store mapping — **no new DB field**.

## Dev Notes

### Touch list (expected)

| Area | Files (indicative) |
|------|-------------------|
| List UI | `src/features/search/components/results-list.tsx` |
| i18n | `src/i18n/locales/app-en.ts`, `app-fr.ts` (remove obsolete list labels) |
| Mockup (optional) | `_bmad-output/planning-artifacts/ui-preview.html` |
| UX doc (optional) | `_bmad-output/planning-artifacts/ux-design-specification.md` |

### Locked product decisions (2026-05-18)

| Topic | Decision |
|-------|----------|
| Description lines | **3**, fixed block height |
| Description empty | **No** `—` placeholder; show empty 3-line area |
| Band top line | Artist, **bold**, 1 line, ellipsis |
| Band bottom line | Title, **normal**, 1 line, ellipsis |
| Album / genre in list | **Removed** |
| Detail screen | **Unchanged** |

### Implementation hints

- Use a single band `View` with two `ThemedText` rows; reserve right padding for icons (mirror mockup `paddingRight` on text).
- Description: `ThemedText` with `numberOfLines={3}`; set `minHeight` / `lineHeight` so one-line notes don’t collapse card height (fixed 3-line block).
- Remove dead styles: `infoRow`, `labelCell` for album/title/genre if unused after refactor.

## References

- `_bmad-output/planning-artifacts/ui-preview.html#compact-note-cards-v2`
- `src/features/search/components/results-list.tsx` — current compact layout
- `src/features/home/store/recent-notes-store.ts` — `RecentNote.description`
- `src/i18n/utils/format-list-date-caption.ts`
- `v1-36-note-detail-and-list-display-created-vs-updated-dates.md`
- `v1-12-mode-pagination-toggle-home-search.md`

## Dev Agent Record

### Agent Model Used

Composer

### Completion Notes List

- `ResultsList`: two-line title band (bold artist, normal title), 3-line fixed description block, date footer unchanged.
- Removed album / genre / label rows from compact cards.
- Removed obsolete `search.list.{artist,album,title,genre}` i18n keys.

### File List

- `src/features/search/components/results-list.tsx`
- `src/i18n/locales/app-en.ts`
- `src/i18n/locales/app-fr.ts`
