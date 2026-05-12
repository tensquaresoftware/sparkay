# Story V1.26 - Add multilingual support (i18n foundations)

## Status

ready-for-dev

## Why this story now

Sparkae now has a stable UX baseline and increasingly polished wording/branding. Introducing proper i18n foundations early avoids hardcoded text debt and enables smooth rollout to additional language communities.

## User Story

As a musician,  
I want to use Sparkae in my preferred language,  
so I can capture and retrieve inspiration naturally without language friction.

## Scope

- Introduce app-wide i18n infrastructure (translation keys + dictionaries + runtime locale resolution).
- Replace hardcoded UI text with translation keys on all main screens (Home, Capture, Search, Note Detail, System, Debug, tab labels, common actions).
- Add language resources for:
  - English (`en`) (default/fallback),
  - French (`fr`) (including the validated FR slogan),
  - Spanish (`es`),
  - German (`de`),
  - Portuguese (`pt-BR`) as priority variant.
- Auto-detect device locale at startup with fallback to `en`.
- Add an app setting to manually override language (persisted locally).

## Out of scope

- Regional legal/compliance copy adaptation.
- RTL languages in this first pass.
- Pluralization edge-case framework beyond basic ICU/simple helper support.

## Language priority rationale (beyond EN/FR)

1. **Spanish (`es`)**: broad global user base and strong creator/music communities.
2. **German (`de`)**: high app quality expectations and good market fit for studio workflows.
3. **Portuguese (`pt-BR`)**: large music-making community and meaningful growth potential.

## Rollout plan

- **V1:** `en`, `fr`, `es`, `pt-BR`, `de`
- **V1.1 / V2:** `it` as first additional language candidate

## Acceptance Criteria (technical)

1. No user-facing primary UI copy remains hardcoded in feature screens covered by this story.
2. App resolves locale at startup and falls back to `en` if unsupported.
3. User can switch language manually in Settings; choice persists between sessions.
4. EN and FR translations are complete for all keys used in covered screens.
5. ES, DE, and PT-BR translations exist for all keys used in covered screens.
6. Missing translation key handling is safe and visible in logs (no crash).
7. Existing behavior/features remain unchanged functionally.
8. `npm run lint` passes.

## Minimum Test Plan

- Start app on `fr`, `en`, `es`, `de`, `pt-BR` locales and validate key screens text.
- Switch language manually from Settings and relaunch app, confirm persistence.
- Force unsupported locale and confirm fallback to English.
- Spot-check slogans and CTA wording in EN/FR.
- Run regression checks on Search, Capture, CSV tools, and note navigation.

## Definition of Done story

- AC 1 to 8 validated.
- Manual i18n checks executed on iOS/Android.
- Lint OK.

## Dev Agent Record

### Completion Notes

- Story created for implementation.

### File List

- `_bmad-output/implementation-artifacts/v1-26-add-multilingual-support-i18n-foundations.md`

### Change Log

- 2026-05-08: Story created (i18n foundations + EN/FR/ES/DE/PT-BR priority set).
