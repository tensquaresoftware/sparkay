# Story V1.13 - Pagination polish and edge-case handling

## Status

review

## Why this story now

Story V1.12 established pagination foundations. This story hardens the experience against real-world edge cases (deletion, filter/query changes, empty pages, return focus) to avoid unstable UX.

## User Story

As a producer,  
I want pagination to remain robust when data changes,  
so I can keep reliable browsing flow during my session.

## Scope

- Automatically adjust current page when the dataset changes.
- Handle these cases:
  - deleting a note on the last page,
  - changing query/filter in Search,
  - returning from detail to list when page became invalid.
- Keep UX clear when page count decreases.
- Ensure focus/card coherence in pagination mode.

## Out of scope

- New sorting features.
- Remote/server pagination.
- Full Home/Search UI redesign.

## Acceptance Criteria (technical)

1. If current page becomes invalid, app repositions to a valid page (no crash).
2. After note deletion, pagination remains coherent (no unhandled empty page).
3. After query/filter change, pagination recalculates correctly.
4. Return from detail to list keeps coherent state (page + focus).
5. Disabled pagination buttons are visually explicit.
6. No perceived performance impact on infinite scroll mode.
7. Consistent behavior on iOS/Android and Light/Dark.

## Implementation plan (suggested)

1. Centralize active-page recomputation logic.
2. Add boundary guardrails (`minPage`, `maxPage`).
3. Strengthen detail-to-list return contract in pagination mode.
4. Add focused manual tests for edge cases.

## Minimum Test Plan

- Go to last page, delete one note, verify valid repositioning.
- Apply a filter that drastically reduces results, verify active page remains valid.
- Open detail from page N and return, verify page/focus coherence.
- Verify disabled states for first/last/page buttons.
- Verify infinite scroll mode remains unaffected.

## Definition of Done story

- AC 1 to 7 validated.
- Manual tests executed.
- Lint OK.

## Dev Agent Record

### Completion Notes

- Pagination: page resets to 1 only when display mode or `paginationResetKey` changes (Search query / matching vs recent), and when list becomes empty.
- Boundary guardrail: `currentPage` is clamped into `[1, totalPages]` when page count or item count changes (deletion, import, etc.), without forcing page 1 on every Home list-length change.
- Controls: `accessibilityState.disabled` added on arrows, plus stronger disabled opacity for clearer rendering.
- Infinite scroll mode remains unchanged (no pagination logic when `displayMode !== 'pagination'`).
- `npm run lint` executed successfully.

### File List

- `src/features/search/components/results-list.tsx`
- `src/features/search/components/pagination-controls.tsx`
- `src/features/search/screens/search-screen.tsx`

### Change Log

- 2026-05-03: V1.13 implementation (pagination polish, Search reset key, page clamping, accessibility and disabled-state visual clarity).
