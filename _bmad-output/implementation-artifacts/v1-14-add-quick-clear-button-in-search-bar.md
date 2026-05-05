# Story V1.14 - Add Quick Clear Button in Search Bar

## Status

done

## Why this story now

Search is used repeatedly during sessions. Clearing the query instantly avoids repetitive manual deletions and accelerates the "try search -> clear -> retry" loop.

## User Story

As a producer,  
I want a visible and fast clear button in the search bar,  
so I can clear the field in one tap with minimal effort.

## Scope

- Add integrated clear button in `SEARCH` page search input.
- Place button at right end of field.
- Required style:
  - round button
  - primary orange background
  - white `x` cross.
- Tap clears current search text instantly.
- List state updates immediately after clear.

## Out of scope

- Complex button animation.
- Global Search page layout redesign.
- Search history / recent searches.

## Acceptance Criteria (technical)

1. `SEARCH` page displays a right-aligned clear button inside the search bar.
2. Button matches style: round, primary orange, white `x`.
3. Tapping button sets query to empty string (`''`).
4. Results update to empty-query state without crash.
5. Button stays readable and accessible in Light/Dark.
6. No impact on detail -> list return navigation.
7. Identical behavior on iOS and Android.

## Suggested implementation plan

1. Extend `search-screen` `TextInput` area with right clear action.
2. Reuse existing color tokens (`UIColors.brand.primary`, `UIColors.neutral.white`).
3. Connect clear action to existing query state (and results refresh logic).
4. Tune hitSlop/min size for touch comfort.

## Minimum Test Plan

- Enter non-empty query, tap clear, verify field clears immediately.
- Verify immediate results update after clear.
- Verify button rendering in Light and Dark.
- Verify touch ergonomics (sufficient tap target).
- Verify no regression in open-detail and return flow.

## Definition of Done story

- AC 1 to 7 validated.
- Manual tests executed.
- Lint OK.

## Dev Agent Record

### Completion Notes

- Added round clear button in `Search` input, positioned on field right side.
- Button applies requested style: primary orange background + white `x`.
- Button only appears when query is non-empty and clears field instantly on tap.
- Search field keeps formatting and Light/Dark readability after integration.
- Technical verification executed: `npm run lint` OK.

### File List

- `src/features/search/screens/search-screen.tsx`

### Change Log

- 2026-05-01: V1.14 implementation (quick clear button in Search bar).
