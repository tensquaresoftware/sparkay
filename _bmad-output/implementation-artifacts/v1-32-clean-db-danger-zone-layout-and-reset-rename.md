# Story V1.32 - Danger Zone: Clean DB action and Reset DB rename / layout

## Status

done

## Implementation notes

- `cleanNotesDatabase()` in `notes-db.ts`: `PRAGMA integrity_check` inside `BEGIN IMMEDIATE`; on failure, `ROLLBACK` with no writes. Removes `favorite_notes` rows whose `note_id` is absent from `notes`. `VACUUM` only when orphans were removed; `PRAGMA optimize` after success.
- Danger Zone: row 1 **Clear Favs** | **Clear Notes**; row 2 **Clean DB** | **Reset DB**. `isCleaningDatabase` participates in `isDatabaseBusy` (V1.30).

## Why this story now

The Database **Danger Zone** only offers destructive clears and a full **Reset Database**. Producers sometimes need a **non-destructive maintenance** path: confirm local store health and remove **safe cruft** (orphaned references, stale caches, redundant rows left by edge-case bugs) without wiping notes. Short labels (**Reset DB**) also keep dense rows readable on small phones.

## User Story

As a producer maintaining my local library,  
I want a **Clean DB** action that checks integrity and removes only unnecessary leftovers,  
so I can tidy the database without losing my notes—and I still want a clearly separated, shorter **Reset DB** for full wipe when I intend it.

## Scope

### UI: Danger Zone layout and labels

- Rename the existing **Reset Database** control to **Reset DB** (button label, confirmation dialogs, and any user-visible copy—keep technical logs/internal names stable if needed).
- **Layout** (two columns, same visual rhythm as today’s first danger row):
  - **Left column:** **Clear Favs** on top, **Clean DB** directly **below** it.
  - **Right column:** **Clear Notes** on top, **Reset DB** directly **below** it.
- Spacing, touch targets, and danger styling stay consistent with existing Danger Zone buttons (reuse or extend shared styles).
- While **Clean DB** runs (if async), follow the same **busy / disable** rules as other database operations once **V1.30** exists; until then, use local `disabled` + loading label pattern consistent with Import/Export.

### Behavior: Clean DB

- **Clean DB** runs a **defined maintenance routine** that:
  1. **Verifies integrity** of the local notes database (constraints, required invariants, and any checks the team documents—e.g. orphaned foreign keys, invalid favorite IDs pointing to missing notes).
  2. **Removes or repairs only safe, non-user-meaningful traces** (exact rules to be enumerated in implementation notes: e.g. orphan cleanup, vacuum/analyze if applicable, rebuild derived stores such as search index from source of truth—**no** deletion of user notes unless an orphan row is provably invalid and unreachable from the app UI; document edge cases).
- **User feedback:** concise result (success summary, counts of items fixed/removed, or “nothing to clean”) and non-blocking error reporting if integrity fails (read-only failure mode: do not partially corrupt; transaction boundaries required).
- **Confirmation:** at minimum one confirmation step (lighter copy than Reset DB; clarify non-destructive intent). Exact copy in English per repo rules.

### Out of scope (for this story)

- Remote sync / server-side repair.
- Changing semantics of **Clear Notes**, **Clear Favs**, or **Reset DB** beyond rename and layout.
- Full database browser or per-table inspection UI.

## Acceptance Criteria

1. Danger Zone shows **Clear Favs** / **Clear Notes** on the first row and **Clean DB** / **Reset DB** on the second row per the **column layout** above.
2. **Reset DB** label replaces **Reset Database** everywhere user-facing; destructive confirmations still clearly describe full reset risk.
3. **Clean DB** exists, is reachable only from Danger Zone, and completes with a **visible outcome** (banner, alert, or status panel—match existing Tools status patterns).
4. Clean routine is **idempotent** and **transaction-safe**; failed runs do not leave the DB in a worse state (document rollback behavior).
5. `npm run lint` passes; manual smoke on iOS + Android after Clean on small and large fixtures.

## Minimum Test Plan

- Tap **Clean DB** on a healthy DB → success message, no data loss (spot-check note count).
- Introduce a **known orphan** in dev/fixture (if available) → Clean removes or reports per spec.
- **Reset DB** still performs full reset after rename; layout does not clip on narrow device.

## References

- `src/features/tools/screens/tools-screen.tsx` (Danger Zone, `handleResetDatabase`, DB helpers under `src/data/db/`).
- Busy UX: `v1-30-database-busy-indicator-and-global-disable.md`.
- System navigation split: `v1-29-structure-system-hub-with-settings-database-debug-subpages.md` (reapply layout when Database moves to sub-screen).
