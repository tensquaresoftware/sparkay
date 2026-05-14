# Story V1.30 - Database busy indicator (animated gear) and global action disable on System

## Status

backlog

## Why this story now

Long-running database work (CSV import/export, favorites clear, full reset, etc.) already disables **Import CSV** and **Export CSV** with inline **Importing…** / **Exporting…** labels and reduced styling. Other actions on the same screen can still be tapped, which risks overlapping operations, confusing state, or corrupted flows. A **single busy signal** in the **Database** section header plus **global temporary disable** of actionable controls makes in-flight work obvious and safe.

## User Story

As a producer,  
I want a clear visual that the database is busy and all risky actions are temporarily unavailable,  
so I do not trigger a second operation while import, export, or maintenance is still running.

## Scope

### Animated gear in Database section title

- In the **Database** block’s **title bar** (same row as the “DATABASE” / section title), add a **gear (cog) icon** at the **far right**.
- When **any tracked database operation** is in progress (see list below), the gear **animates with a continuous rotation** (smooth loop at a sensible speed; respect platform norms).
- When **no** such operation is active, the gear is **hidden** or **static and non-rotating** (product choice: prefer **hidden** when idle to reduce noise—document final choice in implementation).
- Icon color must remain readable on the section title bar background (light/dark themes).

### Tracked “database busy” operations

Include at minimum every flow that mutates or heavily reads the notes DB from this screen today, for example:

- CSV **import** (existing `Importing…` state).
- CSV **export** (existing `Exporting…` state).
- **Clear Favorites** (or equivalent “clearing…” state if present).
- **Clear / reset database** (and any other destructive or long maintenance action on the Tools screen).

A single derived flag (e.g. `isDatabaseBusy`) should be **true** if **any** of the above is active.

### Global disable + grayed buttons

- While `isDatabaseBusy` is **true**:
  - **Every actionable control on the System / Tools screen** is **disabled** (`disabled` / non-pressable) and styled as **inactive** (same gray treatment family as existing disabled Import/Export—consistent opacity/background rules).
  - **Exception / nuance**: Import and Export buttons **keep** their current behavior of swapping label to **Importing…** / **Exporting…** (ellipsis indicates which path is running); they remain disabled like the others.
- When the last active operation completes, **all** controls return to their normal enabled appearance and behavior.

### Non-goals for this story

- Changing **semantics** of import/export beyond what is needed to wire the shared busy flag and global disable.
- New progress bars or percentage estimates (gear + existing copy is enough for V1).

## Out of scope

- Splitting Database onto its own route (see V1.29); this story targets the **current** `ToolsScreen` layout unless V1.29 lands first—then apply the same UX to the **Database sub-screen** only (gear in that screen’s header, disable all actions **on that screen**).

## Acceptance Criteria

1. **Gear** appears in the Database section title row, **right-aligned**, only while at least one tracked DB operation is active (or visible static when idle if product explicitly chooses visibility over hiding—default **hidden when idle**).
2. While busy, the gear **rotates continuously** with animation; when idle, **no** infinite rotation (respect **Reduce motion** / accessibility: offer non-spinning busy cue if reduced motion is on—e.g. opacity pulse or static gear with “busy” semantics preserved).
3. `isDatabaseBusy` (or equivalent) is **true** iff any tracked operation is in flight; no gap where import runs but gear does not spin.
4. While `isDatabaseBusy`, **all** Tools/System screen action **Pressables** are disabled and visually **grayed** (including sections outside Database: Settings row, Debug buttons, etc., if still on the same screen).
5. Import/Export buttons **retain** **Importing…** / **Exporting…** labels during those operations; other buttons stay disabled without necessarily changing label text unless already implemented.
6. No overlapping DB operations from double-taps verified on a slow import fixture.
7. `npm run lint` passes.

## Minimum Test Plan

- Start a **long CSV import** (e.g. large fixture): confirm gear spins, Import shows **Importing…**, **all** other buttons disabled/grayed, completion restores UI.
- Same for **export** if slow enough, or simulate delay in dev.
- Trigger **Clear Favs** / reset path: gear + global disable for the duration of that operation.
- Toggle system **Reduce motion** (if available): confirm acceptable fallback per AC2.

## References

- Current implementation: `src/features/tools/screens/tools-screen.tsx` (`isImporting`, `isExporting`, `isClearingFavorites`, `isResettingDatabase`, etc.).
- Related navigation split: `v1-29-structure-system-hub-with-settings-database-debug-subpages.md`.
