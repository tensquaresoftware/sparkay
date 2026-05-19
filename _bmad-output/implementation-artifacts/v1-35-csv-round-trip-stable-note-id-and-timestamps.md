# Story V1.35 - CSV export/import: stable note id and creation/update timestamps

## Status

done

## Why this story now

Producers export and re-import CSVs (backup, device move, sharing with another Sparkay user). Without stable ids and explicit timestamps in the file, re-import creates duplicates and resets “when was this note created?” to import time. V1.34 provides UUID ids and nullable `updated_at`; this story wires them into the CSV contract and import behavior.

## User Story

As a producer,  
I want my CSV to carry **note id**, **creation time**, and **last update time** (when applicable),  
so re-importing the same file updates existing notes in place instead of duplicating them.

## Scope

### Export

- Add columns (exact header names to match strict import validator, e.g. `id`, `createdAt`, `updatedAt`—align naming with existing camelCase headers).
- `id`: note UUID.
- `createdAt` / `updatedAt`: **machine-readable** values (recommend **Unix epoch milliseconds** as integer string for unambiguous round-trip; document in Dev Agent Record). Human display remains a UI concern.
- `updatedAt` empty when `updated_at` is NULL in DB.

### Import (product rules — default for future users)

1. **Valid `id` (UUID) not already in DB** → insert row; use `createdAt` / `updatedAt` from CSV when valid, else fallbacks below.
2. **Valid `id` already in DB** → **upsert** (replace note fields from CSV row; favorites and flags per existing rules). Same file imported twice → **no duplicate rows**; second import overwrites with same data.
3. **Missing or invalid `id`** → generate **new UUID**; treat as new note. Use `createdAt` from CSV if valid, else **now** for `created_at`. Use `updatedAt` from CSV if valid and non-empty, else **NULL** for `updated_at`.
4. **Invalid `createdAt` / `updatedAt`** → reject row with a clear line error, or use safe fallbacks only where explicitly documented (prefer **strict** validation for timestamps).
5. **Duplicate `id` within the same CSV file** → **reject import** with a validation error listing line numbers (avoids silent “last row wins” data loss).

### Fixtures

- Update all strict CSV fixtures under `tests/fixtures/csv/` to include the new columns and valid UUIDs where required.

## Out of scope

- UI formatting of dates (V1.36).
- Changing non-CSV sync mechanisms.

## Acceptance Criteria

1. Exported CSV includes **id**, **createdAt**, **updatedAt** (empty when never updated).
2. Re-importing an **unchanged** export does **not** increase note count; note ids and timestamps match the file.
3. Duplicate ids **inside one import file** are rejected with a readable error.
4. Strict import validation and `EXPECTED_HEADERS` updated; fixtures under `tests/fixtures/csv/` updated accordingly.
5. `npm run lint` passes.

## Minimum Test Plan

- Export → re-import → same count, same ids, same `created_at` semantics.
- Import file with two identical ids → validation failure.
- Import CSV **without** `id` / `createdAt` / `updatedAt` headers → strict validation error (no legacy format).

## Dependencies

- **V1.34** (UUID ids + nullable `updated_at`) should land first or in the same release train.

## References

- `src/features/tools/services/csv-export.ts`, `csv-import.ts`, `src/data/db/notes-db.ts`.
- Fixtures: `tests/fixtures/csv/`.
