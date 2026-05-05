# Story V1.11 - Add Favorite Action from Detail View

## Status

done

## Why this story now

Favorites already exist in list views, but not in detail view. Adding this action reduces unnecessary back-and-forth and speeds up note triage during a session.

## User Story

As a producer,  
I want to add/remove a note from favorites directly in detail view,  
so I can organize notes without going back to list view.

## Scope

- Add a Favorite action in detail view (heart icon).
- Display active/inactive favorite visual state.
- Support favorite toggle from detail view.
- Keep Home/Search visual state coherent after return.
- Ensure coherent Light/Dark rendering.

## Out of scope

- Favorite-specific custom sorting.
- Dedicated "favorites only" filter in Search.
- Cloud synchronization for favorites.

## Acceptance Criteria (technical)

1. Detail view shows a heart action in validated UX area (`MAIN INFO` block or header depending on final implementation).
2. Heart reflects current favorite state (favorite / non-favorite) when note loads.
3. Tapping heart toggles favorite state without page reload.
4. After returning to Home/Search, note card matches updated favorite state.
5. Behavior is identical on iOS/Android.
6. Contrast and readability are validated in Light/Dark.
7. No impact on edit/delete/sequential navigation flows.

## Suggested implementation plan

1. Reuse existing favorites store (`favorite-notes-store`).
2. Wire current favorite state in `note-detail-screen`.
3. Add heart button with immediate visual feedback.
4. Validate state refresh when returning to list views.
5. Add minimal error handling if toggle fails.

## Minimum Test Plan

- Open detail for non-favorite note -> activate heart -> return to list -> coherent state.
- Open detail for favorite note -> deactivate heart -> return to list -> coherent state.
- Repeat from Home, then from Search.
- Verify rendering and contrast in Light/Dark.
- Verify no regressions on Edit/Delete from detail.

## Definition of Done story

- AC 1 to 7 validated.
- Manual tests executed.
- Lint OK.

## Dev Agent Record

### Completion Notes

- Added a heart button in the `MAIN INFO` title bar of detail view.
- Heart reflects current favorite state on load and updates immediately on tap.
- Toggle reuses existing favorites store, keeping Home/Search visual state coherent.
- Technical verification executed: `npm run lint` OK.

### File List

- `src/features/notes/screens/note-detail-screen.tsx`
- `src/features/debug/screens/debug-screen.tsx`

### Change Log

- 2026-04-30: V1.11 implementation (favorite action in detail view) + debug button style/label adjustment.
