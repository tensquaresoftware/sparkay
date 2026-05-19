# Story V1.44 - Settings header capsule for random main color modes

## Status

done

## Why this story now

**V1.39** delivered fixed main-color swatches and persistence, and mentioned optional random color at cold start, but the product never shipped a user-facing control or the **hourly** refresh behavior. Producers who want variety should cycle three explicit modes from **System > Settings** without hunting debug shortcuts (`ScreenHeaderTitle` double-tap is QA-only).

## User Story

As a Sparkay user customizing my app in **System > Settings**,  
I want a **capsule control** in the Settings title bar that cycles how my main color is chosen,  
so I can keep a fixed accent, get a new random accent on each app launch, or also see the accent change every hour while the app stays open.

## Scope

### 1. Header UI — right-side capsule (Settings only)

- Add a **Pressable capsule** on the **right** of the Settings sticky header (`SystemSettingsScreen`), mirroring existing header patterns (`screenHeaderBarStyles.helpSlot` / Search header capsules).
- Preserve **Back** on the left and centered **Settings** title; capsule must not overlap title on narrow widths (min hit target, truncate label only if unavoidable — prefer compact padding).
- **Three states** (cycle on each tap, wrap `off → random → randomPlus → off`):

| Mode | Capsule label (EN) | Capsule label (FR) | Visual |
|------|-------------------|-------------------|--------|
| `off` | *(no label — icon-only or empty inactive capsule)* | same | **Inactive**: subdued capsule (reuse `UIColors.state.inactiveFilledCapsule*` / `mainColorSubdued` patterns from Search inactive controls) |
| `random` | `Random` | `Aléatoire` | **Active**: filled capsule on main-color bar (`mainColor` / white label) |
| `randomPlus` | `Random+` | `Aléatoire+` | **Active**: same active styling, distinct label |

- `accessibilityLabel` / hint per mode (i18n V1.26): e.g. “Random main color on app launch”, “Random main color on launch and every hour”.
- Capsule is **independent** of swatch selection UI below (section **MAIN COLOR** unchanged structurally).

### 2. Persistence — extend main color preference store

- Extend `src/features/settings/store/main-color-preference-store.ts` and `main-color-preference.json` with:

```ts
type MainColorRandomMode = 'off' | 'random' | 'randomPlus';
```

- Persist `{ paletteId, randomMode }` (backward compatible: missing `randomMode` → `'off'`).
- Expose selectors/hooks: `useMainColorRandomMode()`, `setMainColorRandomMode(mode)`, `cycleMainColorRandomMode()` (optional helper).
- Hydration on app boot must read **both** fields before first meaningful paint (same priority as today’s palette hydrate).

### 3. Random palette selection rules

- Pool = all palettes in `MAIN_COLOR_PALETTE_CYCLE_ORDER` (12 swatches — same as Settings grid / V1.39 list).
- Helper e.g. `pickRandomMainColorPaletteId(excludeId?: MainColorPaletteId)` in `main-color-palettes.ts` or store module.
- **Optional but recommended:** avoid picking the same `paletteId` twice in a row when pool size > 1.

### 4. Runtime behavior

| Mode | When color changes |
|------|-------------------|
| `off` | Only when user taps a swatch (or imports/QA dev shortcuts). **No** automatic changes. |
| `random` | On **cold start** after preference hydrate: assign random `paletteId`, persist it, apply via existing `setMainColorPaletteId` / provider path. |
| `randomPlus` | Same as `random` on cold start **plus** every **60 minutes** while the app process is active and user is not in `off` mode. |

**Hourly timer implementation notes (dev):**

- Start interval when app becomes active (`AppState` `active`) and mode is `randomPlus`; clear on `background`/`inactive` and on mode change/unmount.
- Fire first hourly tick **60 minutes after** the last random assignment (launch roll or previous hourly roll), not aligned to wall-clock unless trivial to test.
- Use existing `setMainColorPaletteId` so UI updates immediately without restart.

**Product UX recommendation (include in implementation):**

- When user **enables** `random` or `randomPlus` via the capsule (transition from `off`), perform **one immediate** random roll so the mode is visible without forcing an app restart. Cold-start and hourly rules still apply afterward.

### 5. Interaction with manual swatches

- Tapping a swatch sets `randomMode` to **`off`**, sets `paletteId` to the swatch, persists both — manual choice wins.
- Cycling capsule to **`off`** keeps the **current** `paletteId` (does not reset to orange).

### 6. i18n (V1.26)

Add keys under `system.settings` (EN + FR), e.g.:

- `randomColorOff` / accessibility for inactive state
- `randomColorRandom` → `Random` / `Aléatoire`
- `randomColorRandomPlus` → `Random+` / `Aléatoire+`
- accessibility strings for each mode

Labels **must** match user spec exactly for active states (`Random`, `Random+`, `Aléatoire`, `Aléatoire+`).

## Out of scope

- Random mode on screens other than Settings (no global header control).
- Free-form color picker / hex entry.
- Changing Help copy (unless a tiny cross-link is requested later).
- Removing QA `TEMP_CYCLE_MAIN_COLOR_ON_HEADER_TITLE_DOUBLE_PRESS` (may coexist).

## Dependencies

| Story | Link |
|-------|------|
| **V1.39** | Settings swatches + persistence (done) |
| **V1.40** | Palettes + derivation (done) |
| **V1.29** | System > Settings route (done) |
| **V1.26** | i18n for labels |

## Acceptance Criteria

1. Settings header shows a **right-aligned capsule**; tapping cycles `off → random → randomPlus → off` with correct EN/FR labels for active states.
2. **`off`**: main color changes **only** via swatch (or existing dev/QA shortcuts); no launch/hourly auto change.
3. **`random`**: on **cold start**, a palette from the 12-swatch pool is chosen, persisted, and applied app-wide without restart.
4. **`randomPlus`**: cold-start behavior as `random`, **and** while the app stays open in foreground, color changes again every **60 minutes** until mode is changed or app killed.
5. Selecting any **swatch** forces `off` and applies that swatch; capsule shows inactive state.
6. Preference survives relaunch (`randomMode` + `paletteId`); switching language updates capsule text.
7. No regression: theme/language sections, swatch grid, contrast rules (V1.39), bordeaux errors (V1.41).
8. `npm run lint` passes; manual test matrix below.

## Tasks / Subtasks

- [x] Extend preference types, JSON persistence, hydrate (AC: 2, 6)
- [x] Implement `pickRandomMainColorPaletteId` + apply on cold start (AC: 3, 4)
- [x] Wire `AppState` + interval timer for `randomPlus` (AC: 4)
- [x] Settings COLOR section title bar controls + cycle handler (AC: 1)
- [x] Swatch press → `off` + palette (AC: 5)
- [x] i18n EN/FR + accessibility (AC: 1, 6)
- [x] Manual QA matrix (AC: 8) — validated by product (2026-05-18)

## Minimum Test Plan

- **off**: pick violet → kill app → relaunch → still violet; capsule inactive.
- **random**: enable → cold start ×3 → three launches can differ (statistical); swatch tap → off + fixed color.
- **randomPlus**: enable → note color at T0 → keep app foreground 60+ min (or temporarily shorten interval in dev-only hook if needed for QA) → color changes; background app → no change until foreground again.
- **Capsule**: cycle labels EN and FR; title/back not clipped on small device.
- **Regression**: orange default for new install; CSV error still bordeaux; success uses active main color.

## Dev Notes

### Touch these files (expected)

- `src/features/tools/screens/system-settings-screen.tsx` — header capsule
- `src/features/settings/store/main-color-preference-store.ts` — mode + hydrate + timers
- `src/constants/main-color-palettes.ts` — random pick helper (if placed here)
- `src/i18n/locales/app-en.ts`, `app-fr.ts` — labels
- App root or existing provider mount — cold-start roll hook after hydrate (e.g. where `hydrateMainColorPreference` already runs)

### Reuse patterns

- Capsule sizing: `search-screen.tsx` `headerMatchCountCapsule` (rounded pill + horizontal padding) for text labels `Random+`.
- Inactive capsule colors: `UIColors.state.inactiveFilledCapsuleBackgroundDark` / `inactiveFilledCapsuleLabelDark` (see Search header).
- Header layout: `screenHeaderBarStyles.helpSlot` (`position: 'absolute', right: 0`) — Settings currently uses `row` + `titleOverlay`; add right slot without breaking back button.

### Architecture compliance

- React Native + Expo + TypeScript; no new dependencies for timers (`AppState` + `setInterval` / `setTimeout` chain).
- Keep store as single source of truth (`useSyncExternalStore` pattern already in place).
- Do not fork palette derivation — always go through `setMainColorPaletteId` / `getMainColorPalette`.

### Edge cases

- Hydrate race: if `randomMode` is `random`/`randomPlus`, perform launch roll **once** after valid hydrate (guard with ref or `lastLaunchRandomApplied` session flag).
- Hourly timer: clear on mode downgrade `randomPlus` → `random` or `off`.
- File write failure: keep in-memory state responsive (existing store pattern).

## References

- `_bmad-output/implementation-artifacts/v1-39-add-primary-color-customization-in-settings.md` — original random-at-launch intent
- `src/features/settings/store/main-color-preference-store.ts`
- `src/features/tools/screens/system-settings-screen.tsx`
- `src/constants/main-color-palettes.ts` — `MAIN_COLOR_PALETTE_CYCLE_ORDER`
- `src/shared/styles/screen-header-bar.ts` — `helpSlot`
- `src/features/search/screens/search-screen.tsx` — capsule styling reference

## Dev Agent Record

### Agent Model Used

Composer (Cursor)

### Completion Notes List

- Shipped `off` / `random` / `randomPlus` with `{ paletteId, randomMode, randomPlusIntervalMinutes }` persistence.
- Controls live in the **COLOR** section title bar (not the page header): Random / Random+ capsules, interval dropdown (1, 5, 15, 30, 60 min) when Random+ is active.
- Random+ rolls on cold start, on interval while foreground, on mode enable, and when interval changes; swatch selection forces `off`.
- UX polish: inactive label token `inactiveCapsuleLabelOnGrayFill*`, menu stacks above swatches, spacing aligned with title bar insets.
- Product sign-off: all modes tested OK; no coupling to capture save or CSV import beyond visual re-render.

### File List

- `src/features/settings/store/main-color-preference-store.ts`
- `src/features/settings/components/main-color-random-controls.tsx`
- `src/features/tools/screens/system-settings-screen.tsx`
- `src/constants/main-color-palettes.ts`
- `src/constants/theme.ts`
- `src/i18n/locales/app-en.ts`
- `src/i18n/locales/app-fr.ts`
