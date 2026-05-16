# Story V1.43 - Document Capture Help accordion on Help screen

## Status

done

## Why this story now

The Help screen already exposes a **Capture Help** parent accordion with placeholder copy (“Coming soon…”). **V1.42** adds header shortcuts that land producers on this section; the accordion must then explain Capture workflows clearly (required fields, save feedback, edit mode, optional blocks, timecodes, etc.).

## User Story

As a producer using **Capture**,  
I want concise **Capture Help** on the Help tab,  
so I understand how to enter and save notes without leaving the app.

## Scope

### Content — Capture Help accordion

Replace the placeholder under **CAPTURE HELP** with structured guidance, English for V1 (i18n later with V1.26), including at minimum:

1. **Purpose** — what Capture is for (EMI / inspiration note entry).
2. **Required fields** — Artist, Album, Title, Genre, start/end time, event description; validation behavior.
3. **Optional fields** — when to use track number, duration, tempo, label, year, compilation/mix, comments; distinction **description** vs **comments** if relevant in UI.
4. **Save flow** — save button, success banner, navigation after save (new vs edit).
5. **Edit mode** — opening an existing note from Home/Search/Detail (high level).
6. **Tips** — autocomplete, keyboard/dictation (native OS), offline (local-first).

Optional nested sub-accordions (only if they improve scanability without cloning Search Help complexity):

- Operators / examples not required unless Capture gains query-like syntax later.

### UX / consistency

- Match **About Sparkae** and **Search Help** typography, colors (`matchingCard` bands), and parent/nested accordion behavior.
- Keep mutual exclusion with other parent accordions when opened via toggle.
- Ensure `?section=capture` from **V1.42** scrolls/focuses this block after content exists (verify after copy lands).

### Out of scope

- Help icons in headers (**V1.42**).
- Changing Capture form validation rules or field set.
- Video or external links.

## Acceptance Criteria

1. **Capture Help** accordion contains **no** “Coming soon” placeholder; copy is accurate vs current Capture UI.
2. Structure is scannable (headings, short paragraphs, bullets where useful).
3. Deep link ` /help?section=capture` opens this accordion expanded with content visible.
4. Copy reviewed for consistency with Help screen tone (factual, producer-oriented).
5. `npm run lint` passes.

## Minimum Test Plan

- Open Help → expand Capture Help → read full content on small phone.
- Capture → header Help icon → lands on documented Capture section (**V1.42**).
- Compare field names in copy against `capture-form.tsx` / validation schema.

## Dependencies

- **V1.42** (recommended first) — producers can reach Capture Help via header; acceptable to ship V1.43 immediately after.
- **V1.3 / V1.4 / V1.7** — Capture behavior reference.

## References

- `src/features/help/screens/help-screen.tsx` — Capture accordion block (~CAPTURE HELP).
- `src/features/capture/components/capture-form.tsx`, `src/features/capture/screens/capture-screen.tsx`.
- `v1-38-help-screen-about-sparkae-and-search-accordions.md` — Help layout patterns.
- `v1-42-home-capture-header-help-shortcuts-to-help-sections.md` — navigation entry points.
