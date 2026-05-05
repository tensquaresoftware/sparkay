# Story V1.15 - Add Clear Favorites Button in System Page

## Status

review

## Why this story now

Favorites can accumulate quickly during daily usage and testing. A quick favorites reset from `SYSTEM` simplifies maintenance and avoids disabling hearts one by one.

## User Story

As a producer,  
I want a "Clear Favorites" button in `SYSTEM`,  
so I can reset all favorites in one action.

## Scope

- Add `Clear Favorites` action in `DATABASE` section (or dedicated section) of `SYSTEM` page.
- Ask for explicit confirmation before execution.
- Remove only favorites (not notes).
- Immediately refresh heart visual state in Home/Search/Note.
- Display success/error feedback consistent with other `SYSTEM` actions.

## Out of scope

- History or undo for clear favorites.
- Selective favorite removal.
- Global System page structure redesign.

## Acceptance Criteria (technical)

1. `Clear Favorites` button is visible in `SYSTEM` page.
2. Button asks for confirmation before destructive action.
3. Action clears favorites table/state without deleting notes.
4. After execution, all hearts appear inactive in all views.
5. Behavior is identical on iOS/Android and Light/Dark.
6. On DB error, error message is displayed and app remains stable.
7. `npm run lint` passes after implementation.

## Suggested implementation plan

1. Add dedicated DB operation to clear all favorites.
2. Expose action in `favorite-notes-store` to force global refresh.
3. Integrate button + confirmation in `tools-screen`.
4. Show success/error status in existing feedback area.

## Minimum Test Plan

- Mark multiple notes as favorite then execute `Clear Favorites`.
- Verify notes still exist.
- Verify hearts are inactive in Home, Search, and Note detail.
- Verify behavior after app restart (empty state persists).
- Verify error message when DB failure is simulated.

## Definition of Done story

- AC 1 to 7 validated.
- Manual tests executed.
- Lint OK.

## Dev Agent Record

### Completion Notes

- Added `Clear Favorites` action in `SYSTEM` page `DANGER ZONE`.
- Added confirmation before destructive action.
- Action clears only favorites (not notes) through dedicated DB operation.
- Favorite visual state is synced immediately in memory via favorites store.
- Success/error feedback is displayed in page status area.
- Technical verification executed: `npm run lint` OK.

### File List

- `src/data/db/notes-db.ts`
- `src/features/notes/store/favorite-notes-store.ts`
- `src/features/tools/screens/tools-screen.tsx`

### Change Log

- 2026-05-01: V1.15 implementation (Clear Favorites in SYSTEM + store/DB sync).
