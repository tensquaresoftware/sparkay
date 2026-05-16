# Deferred Work

## Deferred from: code review of v1-27-optimize-search-performance-on-large-datasets (2026-05-12)

- Empty-state copy in `ResultsList` is misleading for recent/empty-library states (`src/features/search/components/results-list.tsx:111`). Deferred as a pre-existing polish issue outside the V1.27 performance change.
- CSV import preflight still loads all existing notes for duplicate detection (`src/features/tools/screens/tools-screen.tsx`). Deferred as a broader import scalability issue.
- Date labels are formatted with fixed `en-GB` locale (`src/features/home/store/recent-notes-store.ts:83`). Deferred to the upcoming i18n story.

## Platform parity (when Android device available)

- **V1.25b** — Repeat structured-search manual QA on Android (`v1-25b-android-structured-search-parity-qa.md`). V1.25 closed on iOS; does not block V1 delivery.
