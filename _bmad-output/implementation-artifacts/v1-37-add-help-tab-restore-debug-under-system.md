# Story V1.37 - Help as a tab (between Search and System) and restore Debug under System

## Status

done

## Why this story now

Help is easier to discover as a **first-class tab** next to Search, while **Debug** remains an internal surface under **System** (as before V1.28’s hub-only Help path). This corrects navigation: producers open Help from the tab bar; developers still reach Debug from System without mixing the two.

## User Story

As a producer,  
I want **Help** in the bottom tab bar **between Search and System**,  
so I can open guidance in one tap without drilling into System.

As a developer / tester,  
I want **Debug** back as a **System hub sub-page** (stack route under `/tools`),  
so internal actions (e.g. export error preview) stay available without a public tab.

## Scope

- **Tab bar**: insert **Help** between **Search** and **System** (native `app-tabs.tsx` and web `app-tabs.web.tsx` if still in use). Icon + label consistent with existing tab styling (e.g. help-bubble / `help-circle-outline` — final choice in implementation).
- **Routes**:
  - Add a **root-level** Help route for the tab (e.g. `src/app/help.tsx` → `HelpScreen`), not only under `/tools/help`.
  - **Remove** Help from the System hub row list and **remove** `/tools/help` from the tools stack (or replace with redirect to `/help` — prefer single source of truth).
  - **Restore** `/tools/debug` stack screen + hub row **Debug** (subtitle e.g. internal test actions), wiring `DebugScreen` with `nestedInSystemHub` as before.
- **Deep links / shortcuts**: Search **Search Tips** capsule (and any `router.push` to Help) must target the **tab Help route** (e.g. `/help?section=search` or equivalent), not `/tools/help`.
- **Constants**: extend `APP_ROUTES` (or equivalent) with `help`; keep `tools` for System hub stack; ensure no stale references to removed `/tools/help`.
- **Layout / safe area**: Help as a tab screen should respect bottom tab inset + scroll padding where needed (same pattern as other long scroll tabs).
- **Out of scope here**: Help page content redesign (accordions, copy) — see **V1.38**.

## Acceptance Criteria

1. Bottom tab order is: **Home → Capture → Search → Help → System** (hidden routes unchanged).
2. Tapping **Help** opens the Help screen from the tab root; **Help** is no longer a row on the System hub.
3. **System** hub lists **Settings**, **Database**, **Debug**, **…** (no Help row); **Debug** opens the restored debug screen with back navigation to the hub.
4. **Search Tips** capsule navigates to Help on the **tab route** and still scrolls/focuses the **search documentation** section (same behavior as today, updated path).
5. `npm run lint` passes; no duplicate or dead routes for Help/Debug.

## Minimum Test Plan

- Tab order and icons on iOS + Android (and web tab list if applicable).
- System hub → Debug → back; Debug-only flows (e.g. preview export error → Database) still work.
- Search: empty + focused → capsule → Help opens at search section.
- Cold start / deep link: `/help` loads without requiring System.

## References

- Current Help UI: `src/features/help/screens/help-screen.tsx`, former tools route `src/app/tools/help.tsx` (to be removed or redirected).
- System hub: `src/features/tools/screens/system-hub-screen.tsx`, stack `src/app/tools/_layout.tsx`.
- Tab shell: `src/components/app-tabs.tsx`, `src/components/app-tabs.web.tsx`, `src/shared/constants/app-routes.ts`.
- Prior hub story: `v1-29-structure-system-hub-with-settings-database-debug-subpages.md`.
- Prior Help content story: `v1-28-add-help-screen-with-search-reference.md` (navigation superseded by this story for tab placement).
