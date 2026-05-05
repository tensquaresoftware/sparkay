# Story V1.12 - Add a Pagination Mode with a Home/Search toggle

## Status

review

## Why this story now

Infinite scroll works well, but some usage patterns benefit from short and stable pages. This story introduces an on-demand pagination mode without removing infinite scroll.

## User Story

As a producer,  
I want to switch between infinite scroll and pagination in Home/Search,  
so I can adapt note browsing to my reading comfort.

## Scope

- Add a display mode toggle action in Home and Search headers.
- Two available modes:
  - Infinite scroll (current behavior)
  - Pagination
- In pagination mode:
  - 3 cards per page
  - page controls `1, 2, 3, ...`
  - direct first/last page access
- Place pagination controls under the third card (visible at the bottom of list content).
- Keep the selected mode active during the session.

## Out of scope

- Persisting mode across app restarts.
- Custom page size.
- Advanced sort/filter behavior specific to pagination.

## Acceptance Criteria (technical)

1. Home and Search expose a header action to switch display mode.
2. Infinite scroll mode keeps existing behavior.
3. Pagination mode renders exactly 3 cards per page.
4. Pagination controls allow:
   - going to a specific page,
   - going to first page,
   - going to last page.
5. Controls are rendered below listed cards.
6. Mode switching is immediate and crash-free.
7. Opening detail from either mode remains functional.
8. Behavior is consistent across iOS/Android and Light/Dark themes.

## Implementation plan (suggested)

1. Introduce a shared Home/Search list mode state.
2. Create a reusable pagination controls component.
3. Adapt `ResultsList` to support two rendering strategies.
4. Compute `pageCount`, `currentPageItems`, `first/last`.
5. Keep compatibility with existing detail navigation flow.

## Minimum Test Plan

- Toggle mode on Home and verify immediate rendering.
- Toggle mode on Search and verify immediate rendering.
- Verify exactly 3 cards per page in pagination mode.
- Test indexed page buttons + first/last navigation.
- Open a note from each mode and return without crash.
- Verify controls rendering in Light/Dark.

## Definition of Done story

- AC 1 to 8 validated.
- Manual tests executed.
- Lint OK.

## Dev Agent Record

### Completion Notes

- Implemented shared `infinite/pagination` display mode across Home and Search for the current session.
- Added reusable compact pagination controls with first/previous/next/last navigation, numbered pages, and contextual `...`.
- Enforced strict 3-cards-per-page rendering in pagination mode, with controls shown under the list.
- Added display-mode toggle actions in Home/Search headers via dedicated icons (`swap-vertical-outline` for Scroll, `grid` for Pages) with active/inactive colors.
- Stabilized pagination UX by limiting line wraps for Album/Title/Genre (`numberOfLines=1`, tail ellipsis), avoiding disruptive vertical jumps.
- Refined compactness and horizontal alignment of pagination controls for iPhone layouts.
- Technical verification executed: `npm run lint` OK.

### File List

- `src/features/search/store/list-display-mode-store.ts`
- `src/features/search/components/pagination-controls.tsx`
- `src/features/search/components/results-list.tsx`
- `src/features/home/screens/home-screen.tsx`
- `src/features/search/screens/search-screen.tsx`
- `_bmad-output/planning-artifacts/ui-preview.html`

### Change Log

- 2026-05-01: V1.12 implementation (Home+Search Scroll/Pagination toggle, 3-cards-per-page pagination, compact controls, and related UX adjustments).
