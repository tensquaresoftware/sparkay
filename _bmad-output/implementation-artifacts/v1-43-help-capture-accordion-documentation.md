# Story V1.43 - Document Capture Notes accordion on Help screen

## Status

done

## Why this story now

The Help screen already exposed a **Capture Help** parent accordion with placeholder copy (“Coming soon…”). **V1.42** adds header shortcuts that land producers on this section; the accordion must then explain Capture workflows clearly (required fields, edit workflow, optional blocks, tips, etc.).

## User Story

As a producer using **Capture**,  
I want concise **Capture Notes** help on the Help tab,  
so I understand how to enter and save notes without leaving the app.

## Scope

### Content — Capture Notes accordion

Replace the placeholder under **CAPTURE NOTES** (renamed from CAPTURE HELP) with structured guidance, English for V1 (i18n later with V1.26), including:

1. **Intro** — structured text notes, musical event, Search for inspiration later (three short paragraphs, key terms emphasized).
2. **Required Fields** (nested) — TRACK INFO, MUSICAL EVENT (Description as heart of note), times, Save button validation.
3. **Optional Details** (nested) — OPTIONAL DETAILS block; comments vs musical event; deferred capture when rushed.
4. **Edit a Note** (nested) — quick first save, return via Edit button → Edit Note screen; mobile / calm-moment workflow.
5. **Tips** (nested) — autocompletion, offline local capture, Help icon in Capture header.

**Not shipped as a nested section:** dedicated **Save flow** subsection (on-screen behavior only; Save covered briefly under Required Fields). Removed as low value vs. product copy goals.

### UX / consistency

- Match **About Sparkae** and **Search for Notes** typography, colors (`matchingCard` bands), and parent/nested accordion behavior.
- Keep mutual exclusion with other parent accordions when opened via toggle.
- `?section=capture` from **V1.42** scrolls/focuses this block.
- **V1.42 follow-up:** focus and scroll restore on Capture when returning from Help via Back.

### Out of scope

- Help icons in headers (**V1.42**).
- Changing Capture form validation rules or field set.
- Video or external links.
- **Backup & Transfer** Help (separate follow-up work on Help screen).

## Acceptance Criteria

1. **Capture Notes** accordion contains **no** “Coming soon” placeholder; copy is accurate vs current Capture UI.
2. Structure is scannable (intro + nested sub-accordions).
3. Deep link `/help?section=capture` opens this accordion expanded with content visible.
4. Copy reviewed for consistency with Help screen tone (factual, producer-oriented).
5. `npm run lint` passes.

## Minimum Test Plan

- Open Help → expand Capture Notes → read full content on small phone.
- Capture → header Help icon → lands on documented section (**V1.42**); Back restores field focus.
- Compare field names in copy against `capture-form.tsx` / validation schema.

## Dependencies

- **V1.42** — header shortcuts and deep link to Capture section.
- **V1.3 / V1.4 / V1.7** — Capture behavior reference.

## References

- `src/features/help/screens/help-screen.tsx` — Capture Notes accordion and nested bodies.
- `src/features/capture/components/capture-form.tsx`, `src/features/capture/screens/capture-screen.tsx`.
- `src/features/capture/constants/capture-focus-restore.ts` — focus restore when returning from Help.
- `v1-38-help-screen-about-sparkae-and-search-accordions.md` — Help layout patterns.
- `v1-42-home-capture-header-help-shortcuts-to-help-sections.md` — navigation entry points.
