# Story V1.34 - Notes: UUID primary key and nullable `updated_at`

## Status

done

## Why this story now

Stable identity and honest edit metadata are prerequisites for CSV round-trip (V1.35) and clearer UI around creation vs last update (V1.36). Today note ids are generated with a timestamp-random pattern and `updated_at` is always set on insert, which blocks a simple “never edited” rule in the UI and complicates deduplication semantics.

## User Story

As a producer,  
I want each note to have a **stable UUID** as its primary identifier and **`updated_at` empty until the first real edit**,  
so the app can reason about identity and “last change” without guesswork.

## Scope

### Identifier

- New notes receive a **UUID v4** string as `id` (store as `TEXT` primary key in SQLite; format validation on read/write paths).
- **Pre-release only:** no migration from older local schemas. Breaking changes use a **new SQLite file name** so `CREATE TABLE` applies cleanly; older DB files on disk are simply unused (export first if you need data).

### `updated_at` nullable

- Schema: `updated_at` may be **NULL** meaning “never edited after creation.”
- **Insert** on create: set `created_at`, leave **`updated_at` NULL** (do not mirror `created_at` on insert).
- **Update** on edit: set `updated_at` to current time; leave `created_at` unchanged.
- Thread `createdAt` / `updatedAt` through `PersistedNote`, stores, search payloads, and any code that assumed `updated_at` was always non-null (use null-safe comparisons).

### Search tags `ny:` / `nm:` / `nd:` / `nday:` (note date filters)

- **Decision (product):** these tags continue to match **only `created_at`** (note **capture** time), regardless of edits. That keeps the meaning stable and aligned with the original V1.25 intent (“note creation vs release year”).
- If “last activity” search is needed later, add **new explicit tags** (e.g. last-updated year/month) in a separate story—do not overload `ny:` with mixed semantics.

## Out of scope

- CSV column changes (V1.35).
- Note detail / list UI copy and layout (V1.36).

## Acceptance Criteria

1. New notes use **UUID v4** `id`; invalid id writes are rejected or normalized at boundaries.
2. On create, `updated_at` is **NULL**; after first successful edit path, `updated_at` is set and subsequent edits refresh it.
3. All in-app reads handle **NULL** `updated_at` without crashes.
4. Structured search note-date tags use **`created_at` only** for matching (documented in code comment near filter logic).
5. `npm run lint` passes.

## Minimum Test Plan

- Create note → DB row has `updated_at` NULL; edit once → non-null; edit again → increases.
- Search `ny:` against a note edited in a different calendar year than creation: still filters by **creation** year only.

## References

- `src/data/db/notes-db.ts`, capture and detail flows.
- Follow-up: `v1-35-csv-round-trip-stable-note-id-and-timestamps.md`, `v1-36-note-detail-and-list-display-created-vs-updated-dates.md`.
