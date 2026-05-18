# Story V1.46 - First-install settings defaults

## Status

done

## Why this story now

After **V1.26** (i18n), **V1.9** (theme), **V1.39** (main color), and **V1.44** (random modes), first-time producers get a mix of in-memory defaults and lazy persistence. We need an explicit, testable **first-run contract** so a fresh install (no preference files yet) always starts with predictable Settings: **language System**, **theme System**, **color Orange**, **random off** — matching product intent before the user changes anything.

## User Story

As a producer opening Sparkae for the first time after installing the app,  
I want Settings to start with **system language**, **system theme**, **orange** main color, and **random color disabled**,  
so the app behaves consistently on every new device until I choose my own preferences.

## Scope

### First-run contract (no preference files on disk)

When `language-preference.json`, `theme-preference.json`, and `main-color-preference.json` are **absent** (fresh install, or files deleted before first launch in QA):

| Setting | Expected default | Settings UI |
|---------|------------------|-------------|
| Language | `system` | **System** selected |
| Theme | `system` | **System** selected |
| Main color | `orange` (`DEFAULT_MAIN_COLOR_PALETTE_ID`) | Orange swatch selected |
| Random mode | `off` | **Aléatoire** / **Random** capsule **inactive** (not Random+) |

Effective locale and light/dark appearance follow the OS while mode is `system` (existing `resolveAppLocale` / `resolveColorScheme` behavior).

### Implementation expectations

1. **Single source of truth** — Document defaults in one place (e.g. `src/features/settings/constants/first-install-defaults.ts` or comments in each store pointing to the same table). In-memory initial state in the three preference stores must match the contract.
2. **No eager persistence on first launch** — Do not write preference JSON files until the user changes a setting (current hydrate-only-on-read pattern should remain). First run = defaults from code, not from creating files at boot.
3. **No spurious random roll** — With `randomMode: 'off'`, `applyLaunchRandomIfNeeded` must not change palette on first session (already guarded; add/keep test or manual check).
4. **Hydration** — Before `isHydrated`, UI may briefly show defaults; after hydrate with missing files, values must still match the table above (no drift).
5. **Invalid/corrupt files** — On parse failure, fall back to the same first-install defaults (not random mode on, not a non-orange palette unless explicitly migrated).

### Out of scope

- Onboarding wizard or first-run modal.
- Changing defaults for **existing** users who already have preference files (unless a separate migration story is requested).
- Other persisted prefs (list display mode, search history, etc.) unless they conflict with Settings first impression.
- Help copy about defaults (optional follow-up).

## Dependencies

| Story | Link |
|-------|------|
| **V1.26** | Language preference store |
| **V1.9** | Theme preference store |
| **V1.39** | Orange default palette id |
| **V1.44** | Random mode `off` + persistence shape |

## Acceptance Criteria

1. Fresh install (or delete the three preference files, relaunch): language **System**, theme **System**, color **orange**, random **off** — verified in **System > Settings**.
2. No `*-preference.json` files created in the app document directory until the user changes at least one setting.
3. Cold start does **not** change main color while random mode is off.
4. OS “system” language and theme are respected when modes are `system`.
5. Existing installs with saved preferences are unchanged (regression: load persisted values).
6. `npm run lint` passes; manual QA on iOS and Android for fresh-install path.

## Tasks / Subtasks

- [x] Audit current in-memory defaults in `language-`, `theme-`, `main-color-preference-store` (AC: 1)
- [x] Add shared first-install defaults constant / doc (AC: 1, 2)
- [x] Fix any drift vs contract (if audit finds gaps) (AC: 1, 3, 4)
- [x] Confirm no boot-time preference file writes (AC: 2)
- [ ] Manual QA: delete prefs → relaunch; normal user with prefs (AC: 1, 5, 6)

## Minimum Test Plan

- Simulator/device: uninstall app or clear app data → install/open → Settings shows System / System / orange / inactive Random.
- Filesystem: no `language-preference.json`, `theme-preference.json`, `main-color-preference.json` until after changing one setting.
- Change language to French → file appears; relaunch → French kept.
- Enable Random+ → relaunch → random behavior per V1.44; swatch → off + fixed color.

## Dev Notes

### Current code (audit starting point)

| Store | File | In-memory default (2026-05-18) |
|-------|------|--------------------------------|
| Language | `language-preference-store.ts` | `mode: 'system'` |
| Theme | `theme-preference-store.ts` | `mode: 'system'` |
| Main color | `main-color-preference-store.ts` | `paletteId: 'orange'`, `randomMode: 'off'`, `randomPlusIntervalMinutes: 60` |

Likely **verification + documentation** story; implement only if audit finds a gap (e.g. corrupt-file fallback, hydration flash, or accidental persist).

### Files (expected)

- `src/features/settings/store/language-preference-store.ts`
- `src/features/settings/store/theme-preference-store.ts`
- `src/features/settings/store/main-color-preference-store.ts`
- `src/features/tools/screens/system-settings-screen.tsx` (smoke test UI)
- Optional: `src/features/settings/constants/first-install-defaults.ts`

### References

- `src/constants/main-color-palettes.ts` — `DEFAULT_MAIN_COLOR_PALETTE_ID`
- `_bmad-output/implementation-artifacts/v1-44-settings-random-main-color-header-capsule.md`

## Dev Agent Record

### Agent Model Used

_(filled by dev agent)_

### Completion Notes List

### File List
