# Story V1.25 - Add structured search tags with quoted values

## Status

ready-for-dev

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
  - unclosed quotes fall back gracefully (no crash, parsing continues).
- Support boolean tags using only `y` / `n`.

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
- `description:` <-> `ed:`
- `start:` <-> `es:`
- `end:` <-> `ee:`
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

## Acceptance Criteria (technical)

1. Existing non-tag search syntax continues to work unchanged.
2. All V1 short tags filter the expected field correctly.
3. All V1 long aliases map correctly to their short equivalent.
4. Quoted values are supported for strict multi-word matching (`ar:\"depeche mode\"`).
5. Unknown tags are ignored without breaking results.
6. A discreet warning is surfaced when unknown tags are present.
7. Unclosed quotes do not crash parsing and use graceful fallback behavior.
8. Boolean tags `c:` and `m:` accept only `y` / `n`.
9. Tag filters can be combined with existing `+` and `-` operators in one query.
10. `npm run lint` passes.

## Minimum Test Plan

- `ny:2025` returns notes created in 2025.
- `nm:2025-04` and `nm:04` behave as specified.
- `nd:2025-04-30` and `nday:30` behave as specified.
- `ar:\"depeche mode\"` matches strict multi-word artist.
- `artist:\"depeche mode\"` returns same results as short form.
- `c:y`, `c:n`, `m:y`, `m:n` filter correctly.
- Query with unknown tag (e.g. `foo:bar`) still returns valid results and displays warning.
- Query with unclosed quote (e.g. `ar:\"depeche`) does not crash and remains usable.
- Mixed query sample: `ny:2025 g:ambient +choir -drum`.

## Definition of Done story

- AC 1 to 10 validated.
- Manual tests executed on iOS and Android.
- Lint OK.

## Dev Agent Record

### Completion Notes

- Story created for implementation.

### File List

- `_bmad-output/implementation-artifacts/v1-25-add-structured-search-tags-with-quoted-values.md`

### Change Log

- 2026-05-08: Story created (structured tags V1 + aliases + quoted values support).
