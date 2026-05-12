# Story V1.27 - Optimize Search performance on large datasets

## Status

done

## Why this story now

With large imports (10,000+ notes), functional behavior is correct but some key interactions feel slow (around 2-3 seconds) in Search, especially when switching display modes and returning from note detail to list. This creates friction in fast creative workflows.

## User Story

As a producer,  
I want Search transitions to stay responsive even with very large note libraries,  
so I can move between exploration and detail view without breaking creative flow.

## Scope

- Optimize perceived and actual latency for Search interactions on large datasets.
- Focus first on:
  - pagination <-> scroll display-mode switch,
  - transition from note detail back to Search list.
- Preserve current visual behavior and context retention semantics.
- Add lightweight instrumentation/measurement hooks to validate improvements.

## Out of scope

- Full backend/database redesign.
- New search ranking algorithms.
- Functional changes to query syntax (handled by separate stories).

## Acceptance Criteria (technical)

1. With a dataset around 10,000 notes, switching pagination <-> scroll feels near-instant and avoids multi-second UI stalls.
2. Returning from note detail to Search list avoids multi-second visible freeze and preserves current context behavior.
3. No regressions in Search results correctness.
4. No regressions in pagination behavior (page index, nav controls).
5. No regressions in focus/marker behavior after returning from detail.
6. `npm run lint` passes.

## Performance target (initial)

- Aim for sub-500ms perceived response on the two target interactions under 10k-note fixture.
- If device constraints prevent strict threshold, document observed baseline and achieved delta.

## Minimum Test Plan

- Import/load 10k fixture dataset.
- Measure interaction time for pagination <-> scroll before/after optimization.
- Measure detail -> Search list return time before/after optimization.
- Verify context retention still works after performance changes.
- Run manual regression checks for search/filter/pagination consistency.

## Definition of Done story

- AC 1 to 6 validated.
- Measurements captured and documented.
- Lint OK.

## Dev Agent Record

### Completion Notes

- Added a dedicated global Search notes store to avoid reloading all notes on every Search focus/return.
- Search notes are now hydrated once and refreshed explicitly on note mutations (capture/edit/delete/import/reset/clear).
- Precomputed `createdAtLabel` during notes mapping to remove per-card `Intl.DateTimeFormat` work at render time.
- Results list now reads preformatted date labels directly.
- Review pass preserved full empty-query result accessibility while moving Scroll mode to explicit progressive loading.
- Search refresh now ignores stale overlapping refresh completions and exposes a safe mutation-refresh wrapper.
- Lightweight development performance logs were added for large Search refreshes and large ResultsList commits.
- Technical verification executed: `npm run lint` OK.

### Performance Validation Notes

- Development logs emit `[SearchPerf]` entries when refreshing or rendering Search datasets with 1,000+ notes.
- Manual 10k-note validation captured by Guillaume on 2026-05-12:
  - Search refresh: 10,000 notes in 247ms.
  - Pagination commits stayed light: 3/10,000 notes in 42ms, 96ms, 48ms, 93ms; one 1/10,000 commit in 15ms.
  - Scroll mode rendered progressively: 120/10,000 notes in 278-441ms; 240/10,000 notes in 684-868ms.
  - User verdict: test conclusive, no blocking freeze observed.

### File List

- `_bmad-output/implementation-artifacts/v1-27-optimize-search-performance-on-large-datasets.md`
- `src/features/search/store/search-notes-store.ts`
- `src/features/search/hooks/use-search-notes.ts`
- `src/features/search/hooks/use-search.ts`
- `src/features/home/store/recent-notes-store.ts`
- `src/features/search/components/results-list.tsx`
- `src/features/capture/screens/capture-screen.tsx`
- `src/features/notes/screens/note-detail-screen.tsx`
- `src/features/tools/screens/tools-screen.tsx`

### Change Log

- 2026-05-08: Story created (Search performance optimization for 10k+ datasets).
- 2026-05-08: Implemented first optimization pass (cached Search dataset + preformatted date labels).
- 2026-05-12: Code review fixes applied; story remains in progress pending device performance measurements.
- 2026-05-12: Device performance measurements captured; story marked done.

### Review Findings

- [x] [Review][Patch] Preserve full empty-query Search dataset accessibility — user decision 2026-05-12: Search without a query should keep all notes accessible, not cap the result set to 30.
- [x] [Review][Patch] Make Scroll mode progressive but fully reachable — user decision 2026-05-12: avoid rendering all rows at once, but provide an explicit way to load/view more than the initial capped set.
- [x] [Review][Patch] Guard concurrent Search refreshes so stale reads cannot overwrite newer snapshots [`src/features/search/store/search-notes-store.ts:28`]
- [x] [Review][Patch] Handle refresh failures instead of fire-and-forget unhandled rejections after note mutations [`src/features/capture/screens/capture-screen.tsx:154`]
- [x] [Review][Patch] Capture the required V1.27 device measurements using the added `[SearchPerf]` development logs [`_bmad-output/implementation-artifacts/v1-27-optimize-search-performance-on-large-datasets.md:41`]
- [x] [Review][Patch] Add `src/features/search/hooks/use-search.ts` to the V1.27 file list because it contains behavior-changing optimization code [`src/features/search/hooks/use-search.ts:18`]
- [x] [Review][Defer] Empty-state copy in `ResultsList` is misleading for recent/empty-library states [`src/features/search/components/results-list.tsx:111`] — deferred, pre-existing polish issue outside the V1.27 performance change.
- [x] [Review][Defer] CSV import preflight still loads all existing notes for duplicate detection [`src/features/tools/screens/tools-screen.tsx`] — deferred, broader import scalability issue.
- [x] [Review][Defer] Date labels are formatted with fixed `en-GB` locale [`src/features/home/store/recent-notes-store.ts:83`] — deferred to the upcoming i18n story.
