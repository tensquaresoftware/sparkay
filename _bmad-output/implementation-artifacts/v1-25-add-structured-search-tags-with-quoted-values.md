# Story V1.25 - Add structured search tags with quoted values

## Status

done

## Why this story now

The current search parser is efficient for broad keyword lookup, but it becomes ambiguous when users need precise field-based retrieval (for example searching note creation year vs release year). Structured tags solve this ambiguity while preserving fast text search behavior.

## User Story

As a producer,  
I want to use short structured tags in search (with optional quoted multi-word values),  
so I can retrieve the exact notes I need in seconds without ambiguity.

## Scope

- Keep existing search behavior (`OR` implicit, `+` required, `-` excluded).
- Add structured tag filters with short forms.
- Support long aliases for compatibility/readability.
- Support quoted values for strict multi-word matching (e.g. `ar:\"depeche mode\"`).
- Implement tolerant parsing:
  - unknown tags ignored,
  - discreet warning shown (`Unknown filter: ...`),
- Unclosed `"` shows a discreet hint only when there is non-whitespace after the last opening quote (typing `ar:"` alone does not warn); message reminds to add the closing `"`.
- Support boolean tags: short aliases `c:` / `m:` use **`y` / `n`** only; long aliases `compilation:` / `mix:` use **`yes` / `no`** only.

## Tags V1

### Note creation date tags

- `ny:` -> note year (`YYYY`)
- `nm:` -> note month (`YYYY-MM` or `MM`)
- `nd:` -> note date (`YYYY-MM-DD`)
- `nday:` -> note day (`DD`)

### Content and metadata tags

- `ar:` artist
- `al:` album
- `t:` title
- `g:` genre
- `ed:` event description
- `es:` event start time
- `ee:` event end time
- `n:` track number
- `d:` duration
- `bpm:` tempo
- `l:` label
- `y:` release year
- `c:` compilation (`y|n`)
- `m:` mix (`y|n`)
- `com:` comments

### Long aliases (compatibility)

- `noteyear:` <-> `ny:`
- `notemonth:` <-> `nm:`
- `notedate:` <-> `nd:`
- `noteday:` <-> `nday:`
- `artist:` <-> `ar:`
- `album:` <-> `al:`
- `title:` <-> `t:`
- `genre:` <-> `g:`
- `eventdesc:` <-> `ed:`
- `eventstart:` <-> `es:`
- `eventend:` <-> `ee:`
- `tracknum:` <-> `n:`
- `duration:` <-> `d:`
- `tempo:` <-> `bpm:`
- `label:` <-> `l:`
- `year:` <-> `y:`
- `compilation:` <-> `c:`
- `mix:` <-> `m:`
- `comments:` <-> `com:`

## Out of scope

- Advanced numeric/range operators (`>`, `<`, intervals).
- Visual chips UI for active filters.
- Autocomplete for tags.
- Additional boolean value forms (`true/false`, `1/0`).
- **Android device QA** — tracked separately when hardware is available (`v1-25b-android-structured-search-parity-qa.md`). Not required to close this story.

## Acceptance Criteria (technical)

1. Existing non-tag search syntax continues to work unchanged.
2. All V1 short tags filter the expected field correctly.
3. All V1 long aliases map correctly to their short equivalent.
4. Quoted values are supported for strict multi-word matching (`ar:\"depeche mode\"`).
5. Unknown tags are ignored without breaking results.
6. A discreet warning is surfaced when unknown tags are present.
7. Unclosed quotes do not crash parsing; a short hint appears only when there is content after the last opening `"` without a closing quote.
8. Boolean tags: `c:` / `m:` accept only `y` / `n`; `compilation:` / `mix:` accept only `yes` / `no`.
9. Tag filters can be combined with existing `+` and `-` operators in one query.
10. `npm run lint` passes.

## Minimum Test Plan

**Platform for this story:** iPhone (iOS) only. Same checks should be repeated on Android under the separate parity QA story when a device is available.

- `ny:2025` returns notes created in 2025.
- `nm:2025-04` and `nm:04` behave as specified.
- `nd:2025-04-30` and `nday:30` behave as specified.
- `ar:\"depeche mode\"` matches strict multi-word artist.
- `artist:\"depeche mode\"` returns same results as short form.
- `c:y`, `c:n`, `m:y`, `m:n` filter correctly.
- `compilation:yes`, `compilation:no`, `mix:yes`, `mix:no` filter the same as short forms.
- Query with unknown tag (e.g. `foo:bar`) still returns valid results and displays warning.
- Query with unclosed quote after content (e.g. `ar:\"depeche`) does not crash, shows the closing-quote hint, and remains usable.
- Mixed query sample: `ny:2025 g:ambient +choir -drum`.

## Definition of Done story

- AC 1 to 10 validated.
- Minimum test plan executed on **iOS (iPhone)**.
- Lint OK.

**Not part of this DoD:** Android manual validation (see `v1-25b-android-structured-search-parity-qa.md` and product story 2.5 when scheduling platform parity work).

## Dev Agent Record

### Completion Notes

- Story created for implementation.
- Added structured query parsing with short tags, long aliases, quoted values, unknown-filter warnings, boolean filters (`c`/`m` with `y`/`n`, `compilation`/`mix` with `yes`/`no`), and unclosed-quote warning.
- Search now applies structured filters together with existing plain word, `+word`, and `-word` behavior.
- Search notes now expose the metadata fields needed by structured filters.
- Technical verification executed: `npm run lint` OK.
- 2026-05-16: Automated `parseQuery` acceptance checks passed (minimum test plan, parser layer).
- iOS (iPhone) manual validation executed during implementation iterations; satisfies this story's DoD.
- Android parity QA decoupled to `v1-25b-android-structured-search-parity-qa.md` (backlog until device available).

### File List

- `_bmad-output/implementation-artifacts/v1-25-add-structured-search-tags-with-quoted-values.md`
- `src/features/search/services/query-parser.ts`
- `src/features/search/hooks/use-search.ts`
- `src/features/search/screens/search-screen.tsx`
- `src/features/home/store/recent-notes-store.ts`

### Change Log

- 2026-05-08: Story created (structured tags V1 + aliases + quoted values support).
- 2026-05-13: Implemented structured search tags and warning display; manual app validation still pending.
- 2026-05-15: Long-alias booleans `yes`/`no`; `Unclosed quote` warning; mini-story V1.25 QA Android for deferred Android pass.
- 2026-05-16: Long aliases `eventdesc` / `eventstart` / `eventend`; unclosed-quote hint only after non-empty tail; hint copy: `Don't forget the closing quote.`
- 2026-05-16: Dev Story complete for implementation scope; status → `review`.
- 2026-05-16: DoD scoped to iOS only; Android parity moved to standalone story `v1-25b`; status → `done`.
