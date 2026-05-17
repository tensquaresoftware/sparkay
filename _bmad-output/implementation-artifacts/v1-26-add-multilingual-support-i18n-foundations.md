# Story V1.26 - Add multilingual support (i18n foundations)

## Status

in-progress

## Why this story now

Sparkae now has a stable UX baseline and increasingly polished wording/branding. Introducing proper i18n foundations early avoids hardcoded text debt and enables a quality French rollout (Guillaume can refine copy) before adding more locales in V2.

## User Story

As a musician,  
I want to use Sparkae in my preferred language,  
so I can capture and retrieve inspiration naturally without language friction.

## Scope

- Introduce app-wide i18n infrastructure (translation keys + dictionaries + runtime locale resolution).
- Replace hardcoded UI text with translation keys on all main screens (Home, Capture, Search, Note Detail, System, Debug, tab labels, common actions).
- Add language resources for **English (`en`)** and **French (`fr`)** only:
  - `en`: default / fallback when a key or locale is missing,
  - `fr`: full parity with `en` for covered screens (including validated FR slogan where applicable).
- **Language preference** (persisted locally, same UX pattern as Theme):
  - **`system`**: follow the device locale (iOS/Android) at runtime; map to `en` or `fr` when supported, otherwise `en`,
  - **`en`**: force English,
  - **`fr`**: force French.
- Wire **Settings → LANGUAGE** block: three choice buttons **System | English | French** (replace the current non-persisted preview state).
- Use locale-aware formatting for dates/captions where covered (e.g. `Intl.DateTimeFormat` + translated labels; see `deferred-work.md`).

## Out of scope

- **Additional locales** (`es`, `de`, `pt-BR`, `it`, …) — deferred to **V2** (add new JSON catalog + register locale; no architecture change expected).
- Regional legal/compliance copy adaptation.
- RTL languages in this first pass.
- Pluralization edge-case framework beyond basic interpolation / simple plural helper if needed later.

## Language rollout

- **V1 (this story):** `en`, `fr` + `system` preference.
- **V2+:** Spanish, German, Portuguese (Brazil), Italian, etc., as separate product decision; Guillaume or native speakers validate copy per locale.

## Acceptance Criteria (technical)

1. No user-facing primary UI copy remains hardcoded in feature screens covered by this story.
2. With preference **`system`**, app language follows device locale: `fr*` → French, `en*` → English, any other → English fallback.
3. User can set **`en`** or **`fr`** in Settings; choice persists across sessions and overrides device locale.
4. User can set **`system`** in Settings; choice persists; app again follows device locale when it changes (on next launch or when OS reports locale change, per implementation).
5. EN and FR translations are **complete** for all keys used in covered screens.
6. Missing translation key handling is safe and visible in logs (no crash); missing FR value falls back to EN string for that key.
7. Existing behavior/features remain unchanged functionally (search syntax, CSV, navigation, etc.).
8. `npm run lint` passes.

## Minimum Test Plan

- Device/simulator set to **French**: preference **System** → UI in French; **English** → UI in English; **French** → UI in French.
- Device/simulator set to **English**: same three checks.
- Device locale **unsupported** (e.g. `de`): **System** → English; manual **French** still works.
- Change preference, kill app, relaunch → persistence confirmed.
- Spot-check slogans and CTA wording in EN/FR.
- Spot-check date/label formatting in both languages.
- Regression: Search, Capture, CSV tools, note navigation.

## Definition of Done story

- AC 1 to 8 validated.
- Manual i18n checks executed on iOS (Android when available).
- Lint OK.

## Dev Agent Record

### Completion Notes

- Story created for implementation.

### File List

- `_bmad-output/implementation-artifacts/v1-26-add-multilingual-support-i18n-foundations.md`

### Change Log

- 2026-05-08: Story created (i18n foundations + EN/FR/ES/DE/PT-BR priority set).
- 2026-05-17: Scope narrowed to EN+FR; System language preference; implementation started.
- 2026-05-17: Scope narrowed to **EN + FR** only; **System | English | French** language preference added (mirror Theme); ES/DE/PT-BR moved to V2.
