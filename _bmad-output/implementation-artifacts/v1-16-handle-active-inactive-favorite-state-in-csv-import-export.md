# Story V1.16 - Handle Active/Inactive Favorite State in CSV Import/Export

## Status

review

## Why this story now

CSV import/export already exists but does not explicitly cover favorite status. To ensure true data portability, favorite state must be serialized and restored correctly.

## User Story

As a producer,  
I want to export and re-import favorite state (active/inactive) through CSV,  
so I can preserve favorite markers after migration or restore.

## Scope

- Extend CSV schema with a `favorite` column (or equivalent agreed name).
- Export favorite value for each note.
- Import this value and restore state in local DB.
- Define robust normalization for imported values (e.g. `1/0`, `true/false`, `yes/no`).
- Use one unique CSV format with mandatory `favorite` column.

## Out of scope

- Cloud sync of favorites.
- New favorite usage metrics.
- Full redesign of existing CSV format.

## Acceptance Criteria (technical)

1. Exported CSV contains dedicated favorite-state column.
2. Favorite note exports with reliable active indicator.
3. Import correctly restores active/inactive favorite state for each valid row.
4. CSV without favorite column is rejected with explicit error.
5. Invalid favorite values are handled by explicit rule (error or documented fallback).
6. After import, UI hearts immediately reflect restored state.
7. Behavior is consistent on iOS/Android and Light/Dark.
8. `npm run lint` passes after implementation.

## Suggested implementation plan

1. Update CSV generation (`csv-export`) with favorite column.
2. Extend CSV parse/validation (`csv-import`) with normalization rules.
3. Adapt DB operations to persist favorite state during import.
4. Refresh `favorite-notes-store` after import for immediate UI sync.
5. Document new column in import/export guidance.

## Minimum Test Plan

- Export mixed dataset (active + inactive favorites), verify CSV content.
- Re-import CSV into empty DB, verify exact favorite restoration.
- Import CSV without favorite column, verify explicit rejection.
- Import CSV with invalid favorite values, verify expected behavior.
- Verify heart visual coherence in Home/Search/Note after import.

## Definition of Done story

- AC 1 to 8 validated.
- Manual tests executed.
- Lint OK.

## Dev Agent Record

### Completion Notes

- Extended CSV export with `favorite` column.
- Export aligned with actual favorite state in DB (`favorite_notes` lookup).
- CSV import now uses unique format with mandatory `favorite` column.
- Favorite normalization/validation supports `true/false/1/0/yes/no/y/n/oui/non`.
- Import persists favorites in DB when notes are inserted.
- Immediate UI sync after import through favorites store refresh.
- Technical verification executed: `npm run lint` OK.

### File List

- `src/features/tools/services/csv-export.ts`
- `src/features/tools/services/csv-import.ts`
- `src/data/db/notes-db.ts`
- `src/features/notes/store/favorite-notes-store.ts`
- `src/features/tools/screens/tools-screen.tsx`

### Change Log

- 2026-05-01: V1.16 implementation (active/inactive favorites in CSV import/export, unique format without legacy backward compatibility).
