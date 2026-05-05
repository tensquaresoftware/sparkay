# Story V1.23 - Persist Scroll/Pages display mode across sessions

## Status

review

## Why this story now

Home/Search display mode is useful during a session, but it always resets to `Scroll` when the app restarts. This story removes that friction by automatically restoring the last user preference.

## User Story

As a producer,  
I want my display mode (`Scroll` or `Pages`) to persist across sessions,  
so I can keep my preferred browsing setup without reconfiguring it every launch.

## Scope

- Persist list mode (`infinite` / `pagination`) locally on the device.
- Load preference at app startup and apply it to Home and Search.
- Keep existing toggle behavior (header icons) without regression.
- Define a clear fallback value when no preference exists yet.

## Out of scope

- Cloud sync of mode across devices.
- Separate Home vs Search setting (a single preference is enough for V1).
- Adding new display modes.

## Acceptance Criteria (technical)

1. When user selects `Pages`, closes app and relaunches, `Pages` is restored.
2. When user selects `Scroll`, closes app and relaunches, `Scroll` is restored.
3. Home and Search stay synced on the same restored preference.
4. If no local preference exists, app uses `Scroll` by default.
5. If local read fails, app remains stable and falls back to `Scroll`.
6. Mode switching remains immediate and crash-free.
7. Behavior is consistent across iOS/Android and Light/Dark.
8. `npm run lint` passes after implementation.

## Implementation plan (suggested)

1. Extend `list-display-mode-store` with async startup hydration from local storage.
2. Persist value on each `setListDisplayMode(...)`.
3. Expose a store-readiness indicator (or fallback strategy) to avoid first-render glitches.
4. Ensure Home/Search read the same store and do not overwrite preference.

## Minimum Test Plan

- Switch to `Pages`, fully kill app, relaunch -> `Pages` is active.
- Switch to `Scroll`, fully kill app, relaunch -> `Scroll` is active.
- Check Home then Search after relaunch -> same mode on both screens.
- Simulate missing storage key -> `Scroll` mode.
- Verify read/parse error does not crash app.

## Definition of Done story

- AC 1 to 8 validated.
- Manual tests executed.
- Lint OK.

## Dev Agent Record

### Completion Notes

- Added display-mode persistence in `list-display-mode-store` using Expo FileSystem (modern `File/Paths` API).
- Automatic startup hydration: read `list-display-mode.json`, validate mode (`infinite|pagination`), then apply to store.
- Robust fallback: when value is missing or read fails, mode remains `infinite` without crash.
- Write persistence: `setListDisplayMode(...)` still updates UI immediately, then persists preference asynchronously.
- Added `isHydrated` indicator exposed via `useListDisplayModeHydrated()` for explicit UI control if needed.
- Technical verification executed: `npm run lint` OK.

### File List

- `src/features/search/store/list-display-mode-store.ts`
- `package.json`
- `package-lock.json`

### Change Log

- 2026-05-05: V1.23 implementation (Scroll/Pages mode persistence across sessions with Expo FileSystem).
