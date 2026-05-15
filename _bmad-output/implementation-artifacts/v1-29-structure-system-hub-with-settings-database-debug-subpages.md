# Story V1.29 - Structure System as a hub with Settings, Database, and Debug sub-pages

## Status

done (implemented 2026-05-14)

## Why this story now

The System screen (`ToolsScreen` / “tools” tab) aggregates settings shortcuts, database maintenance, stats, and debug actions on one long scroll. Splitting into **sub-pages** improves scanability, leaves room for growth (e.g. Help from V1.28), and matches a familiar “hub + drill-down” pattern on mobile.

## User Story

As a producer,  
I want the System area organized into clear sub-pages (Settings, Database, Debug),  
so I can find maintenance and configuration tasks quickly without scrolling through unrelated blocks.

## Scope

### System hub (root)

- The **System** tab shows a **hub** screen: a list of navigation rows, one per sub-area.
- Each row shows the **sub-page title** (e.g. “Settings”, “Database”, “Debug”) and a **right-pointing chevron** (or equivalent) indicating navigation to a deeper screen.
- Tapping a row opens the corresponding sub-page (stack navigation, nested route group, or equivalent—implementation choice must preserve deep linking clarity).
- The hub stays **minimal**: no duplicate of full Database or Debug content—only entry points.

### Sub-pages (initial set)

1. **Settings**  
   - Hosts options discussed elsewhere (language, theme, and other preferences as they exist or migrate from the current “Open Settings” flow).  
   - Exact fields can grow over time; this story delivers the **route + screen shell** and moves or links existing settings entry points here as appropriate.

2. **Database**  
   - Hosts **Import CSV**, **Export CSV**, danger/maintenance actions currently on System (**Clear Favs**, reset/clear flows, etc.), and the **informative Database / stats** block (counts, health copy—whatever is shown today for the local database).  
   - Section titles (e.g. “DANGER ZONE”) may remain grouped inside this screen.

3. **Debug**  
   - Hosts the **two existing test buttons** (or current debug-only actions) exactly as today, isolated from production-oriented flows.

### Navigation and back behavior

- Each sub-page shows a **top back control**: **left arrow** + label (e.g. “System” or “Back”) that returns to the **System hub**.
- **Tab bar**: tapping the **System** tab while already on a sub-page returns the user to the **System hub** (stack reset or pop-to-root—behavior must match platform expectations and be consistent on iOS/Android).
- Forward navigation from hub → sub-page uses the **right arrow** affordance on hub rows only; sub-page headers use the **back** pattern above.

### Extensibility

- Adding a new sub-page later should be a **small change**: new hub row + new route/screen file (or pattern documented in code comments).

## Out of scope

- **Help** content and replacement of Debug at tab level (see V1.28); this story **keeps Debug as a System sub-page**. When V1.28 is implemented, product should decide whether Help replaces the Debug sub-route or is added alongside—update both stories when that decision is locked.
- Redesigning individual forms (Capture, etc.) beyond what must move for routing.

## Acceptance Criteria

1. System tab opens a **hub** with at least three rows: **Settings**, **Database**, **Debug**, each with title + **right-pointing** navigation icon.
2. **Settings** sub-page opens from its row; houses or clearly links settings options (language path aligned with V1.26 when applicable).
3. **Database** sub-page contains Import/Export/Clear (and related) actions plus the **database info/stats** block currently on System; no orphaned duplicate of those blocks on the hub.
4. **Debug** sub-page contains the **two current test actions** (parity with pre-split behavior).
5. Sub-pages expose a **top back** affordance (**left arrow**) returning to the System hub.
6. With a sub-page visible, tapping the **System** tab in the bottom bar returns to the **System hub**.
7. `npm run lint` passes; no broken navigation from other tabs into System flows that previously targeted a single screen.

## Minimum Test Plan

- Hub → each sub-page → back → hub.
- Hub → Database → run a smoke path (e.g. export or import cancel) ensuring layout and actions still work.
- From a sub-page, tap **System** tab twice / once as needed to confirm **pop-to-root** behavior.
- Deep link or cold start: confirm default landing is hub unless a documented sub-route is supported.

## References

- Hub: `src/features/tools/screens/system-hub-screen.tsx`, `src/app/tools/index.tsx`.
- Sub-pages: `system-settings-screen.tsx`, `system-database-screen.tsx`, Help (`help-screen.tsx` + `src/app/tools/help.tsx`).
- Stack layout: `src/app/tools/_layout.tsx`. Debug tab removed; `APP_ROUTES.debug` removed.
- Related: V1.9 utility settings, V1.28 Help + search reference (coordinate Debug vs Help), V1.26 i18n for language settings.
