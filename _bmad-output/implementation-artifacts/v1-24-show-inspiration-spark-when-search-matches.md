# Story V1.24 - Show inspiration spark when search has matches

## Status

review

## Why this story now

On mobile, the iOS keyboard can hide most of the search results area while the user is typing. A lightweight visual indicator near the search title gives immediate feedback that the current query returns matches, without forcing keyboard dismissal.

## User Story

As a producer,  
I want a visible spark indicator when my current search finds notes,  
so I can instantly feel that inspiration is available even if results are partially hidden by the keyboard.

## Scope

- Add a spark/star indicator to the right of `Look For Inspiration...`.
- Display the indicator only when:
  - the search query is non-empty,
  - and at least one result matches.
- Hide the indicator when:
  - query is empty,
  - or no result matches.
- Display the number of matching notes with the indicator.
- Support large counts (e.g. `156`) without layout break:
  - count can be inside a badge next to the icon if embedding in the icon is not readable.

## Out of scope

- Animated effects (pulse, glow, bounce).
- Haptic feedback.
- Replacing existing `Matching Notes` / `Recent Notes` list title logic.

## Acceptance Criteria (technical)

1. The `Look For Inspiration...` row shows no indicator when query is empty.
2. With a non-empty query and zero matches, no indicator is shown.
3. With a non-empty query and one or more matches, a spark/star indicator is shown on the right side with natural spacing.
4. The displayed count equals the exact number of matching notes.
5. The layout remains readable and stable for 1, 2, and 3+ digit counts (e.g. `1`, `24`, `156`).
6. Behavior is consistent on iOS and Android in light/dark themes.
7. `npm run lint` passes.

## Minimum Test Plan

- Query empty -> indicator hidden.
- Query with no matches -> indicator hidden.
- Query with matches -> indicator visible + correct count.
- Validate visual behavior for high counts (seed data example: >=100).
- Check rendering in iOS/Android and light/dark.

## Definition of Done story

- AC 1 to 7 validated.
- Manual tests executed.
- Lint OK.

## Dev Agent Record

### Completion Notes

- Added an inspiration indicator next to `Look For Inspiration...` in Search.
- Indicator appears only when query is non-empty and returns one or more results.
- Indicator combines a spark icon and a result-count badge.
- Count badge supports multi-digit values without layout break (e.g. `156`).
- Technical verification executed: `npm run lint` OK.

### File List

- `_bmad-output/implementation-artifacts/v1-24-show-inspiration-spark-when-search-matches.md`
- `src/features/search/screens/search-screen.tsx`

### Change Log

- 2026-05-06: Story created (spark match indicator + result count near search title).
- 2026-05-06: Implemented Search inspiration indicator and count badge.
