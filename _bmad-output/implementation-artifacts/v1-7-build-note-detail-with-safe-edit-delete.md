# Story V1.7 - Note Detail with Safe Edit/Delete

## Status

done

## Why this story now

Sparkay's value loop is incomplete if users cannot open a card and read a full captured note, especially the musical-event description (EMI). This capability is central to quickly rediscovering creative ideas during a session.

## User Story

As a producer,  
I want to open a note from a card (Home or Search) and view full details,  
so I can quickly review complete creative context (required fields + optional fields + EMI) and decide what to do next.

## Scope

- Navigate to a detail screen from any clickable note card.
- Display **all note fields**:
  - required: artist, album, title, genre, startTime, endTime, description
  - optional: trackNumber, duration, tempo, label, year, comments, isCompilation, isMix
- Detail actions:
  - Edit (open capture pre-filled)
  - Delete (explicit confirmation)
- Refresh visible lists after delete/edit (Home, Search, Recent).

## Out of scope

- New search engine behavior.
- Database schema redesign.
- Advanced post-MVP audio features.

## Acceptance Criteria (technical)

1. From `ResultsList` (Home and Search), tapping a card opens detail with the correct note ID.
2. Detail view renders all available fields, with readable fallback (`—`) when optional values are empty.
3. EMI/Description block is visually prioritized and immediately readable (not hidden in collapsible UI).
4. `Edit` opens capture flow in edit mode with existing values pre-filled.
5. `Delete` asks for confirmation, then removes note from all visible lists without inconsistency.
6. Return to Search preserves at least the query; scroll preservation is handled in V1.8.
7. Consistent Light/Dark rendering (readable contrast across all detail sections).
8. Identical iOS/Android behavior for navigation, rendering, and confirmations.

## Suggested implementation plan

1. Add note-detail route (e.g. `src/app/note/[id].tsx`) and feature screen.
2. Extend `ResultsList` with `onPressNote(note)` and trigger `router.push`.
3. Add DB access to fetch note by `id` and delete specific note.
4. Build detail UI sections:
   - note header (artist/album/title/genre)
   - EMI block (description)
   - timing block
   - optional metadata block
5. Wire `Edit` to capture route with edit payload.
6. Wire `Delete` plus stores refresh (`refreshRecentNotes`, search state).

## Minimum Test Plan

- Open note from Home and Search, verify same content.
- Verify all optional fields are visible for notes imported by CSV.
- Verify fallback `—` for missing optional fields.
- Delete from detail and confirm immediate disappearance in Home/Search.
- Edit from detail, save, and verify updated value on return.
- Verify readability and contrast in Light/Dark.
- Verify flow on iOS and Android (or equivalent simulators).

## Risks and mitigations

- **Navigation/state risk:** losing Search context  
  **Mitigation:** preserve query in this story, preserve scroll in V1.8.
- **Store regression risk:** lists not refreshed after deletion  
  **Mitigation:** centralize post-mutation refresh.
- **Dense UI risk:** overloaded detail screen  
  **Mitigation:** clear sections + typographic hierarchy + EMI prioritization.

## Dependencies

- SQLite persisted notes (already available).
- Shared `ResultsList` in Home and Search (already available).

## Definition of Done

- AC 1 to 8 validated.
- Manual tests from the plan executed.
- No visible regression on capture/search/export/import flows.

## BMAD Sync (2026-04-29)

- Implementation delivered:
  - detail route `note/[id]`
  - full-field display
  - edit/delete actions
  - Light/Dark visual coherence
- Additional UX improvements were delivered during implementation (enhanced detail navigation, origin-note marker, favorites).
- Status moved to `Review` to reflect delivered code pending formal BMAD review (`[CR] Code Review`).

### Review Findings

- [x] [Review][Decision] `grouping` field missing in detail/capture flow — decision: `grouping` is product-abandoned and replaced by `isMix`/`isCompilation`; AC aligned with this scope.
- [x] [Review][Decision] Schema change (`favorite_notes`) outside initial story scope — decision: scope extension officially accepted in V1.7 (Favorites kept in this story).
- [x] [Review][Patch] Editing could succeed on non-existing note + stale form state [`src/features/capture/screens/capture-screen.tsx`, `src/data/db/notes-db.ts`]
- [x] [Review][Patch] Search context lost after edit (source/query params not propagated) [`src/features/capture/screens/capture-screen.tsx`, `src/features/notes/screens/note-detail-screen.tsx`]
- [x] [Review][Patch] Focus reset ignored when `focusedNoteId=''` after deletion [`src/features/home/screens/home-screen.tsx`, `src/features/search/screens/search-screen.tsx`, `src/features/notes/screens/note-detail-screen.tsx`]
- [x] [Review][Patch] Unhandled async DB errors during detail load/delete [`src/features/notes/screens/note-detail-screen.tsx`]
- [x] [Review][Patch] Dark-mode contrast regressions (search input + detail text + date metadata) [`src/features/search/screens/search-screen.tsx`, `src/features/notes/screens/note-detail-screen.tsx`, `src/features/search/components/results-list.tsx`]
- [x] [Review][Patch] Orphan favorite risk after clear/reset DB [`src/data/db/notes-db.ts`]
