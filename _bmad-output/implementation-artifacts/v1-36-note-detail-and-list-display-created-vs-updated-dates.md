# Story V1.36 - Note list and detail: creation vs update dates (`Note infos` block)

## Status

done

## Why this story now

After `updated_at` can be NULL (V1.34), the UI should communicate clearly: simplified surfaces show one line (created vs last update), while the note detail screen surfaces both timestamps in a structured block consistent with other collapsible sections.

## User Story

As a producer,  
I want to see **when a note was created** and **when it was last updated** in a clear layout,  
so I understand freshness without cluttering the main note fields.

## Scope

### Simplified note surfaces (e.g. cards / compact rows)

- If **`updated_at` is NULL** → show **“Note created on …”** (human-readable format, same family as today).
- If **`updated_at` is set** → show **“Note updated on …”** (using last update time).

### Note detail screen

- Add a collapsible section **“Note infos”** placed **below** “Optional details” (same title bar + background treatment as sibling blocks).
- **Two-column layout** (labels left, values right), consistent with other paired blocks:
  - **Created on** → always show formatted creation date/time.
  - **Updated on** → show formatted date/time when `updated_at` is non-null; when never updated, show an **em dash** `—` in the value column (not an empty cell).
- Remove or relocate the legacy single-line “Note created on …” at the top if it conflicts; **target layout**: timestamps grouped in **Note infos** near the bottom flow (after optional details), with Edit/Delete placement adjusted per final UX pass (product: timestamps live in **Note infos**; actions remain discoverable—do not hide destructive actions under excessive scroll if current pattern places them at bottom).

## Out of scope

- Changing CSV formats (V1.35).
- New search tags for “last updated” (optional future story).

## Acceptance Criteria

1. Compact list / card copy follows the **NULL `updated_at` → created** vs **non-null → updated** rule.
2. Detail screen includes **Note infos** with **Created on** / **Updated on** columns; **—** when no update.
3. Formatting matches existing human-readable style (e.g. “14 May 2026 at 14:10”) or a single documented locale format.
4. No layout regressions on small devices; `npm run lint` passes.

## Minimum Test Plan

- Never-edited note: list shows created line; detail shows Created + Updated `—`.
- Edited note: list shows updated line; detail shows both timestamps.

## Dependencies

- **V1.34** for nullable `updated_at` semantics.

## References

- `src/features/notes/screens/note-detail-screen.tsx`, `src/features/search/components/results-list.tsx` (or other compact note UIs).
