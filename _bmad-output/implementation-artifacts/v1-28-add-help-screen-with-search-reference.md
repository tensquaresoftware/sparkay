# Story V1.28 - Add Help screen with full search reference (replace Debug)

## Status

done (implemented 2026-05-15)

## Why this story now

The Search screen accumulated UI density: inline “search tips” compete with the query field, recent queries, and results. Users need deeper guidance (concrete examples, full filter list with short and long forms such as `ar:` vs `artist:`) without crowding Search. A dedicated **Help** entry point fits that content and aligns with removing the **Debug** tab in favor of a user-facing help surface.

## User Story

As a producer,  
I want structured search and query syntax explained in a dedicated Help area,  
so I can learn filters and operators at my own pace without cluttering the Search screen.

As a producer who is unsure how to search,  
I want a discreet **Search Tips** shortcut while the query field is focused and still empty,  
so I can jump to full guidance without leaving the mental context of composing a query.

## Scope

- Replace the **Debug** tab/screen with a **Help** screen (navigation and route updates as needed when Debug is removed).
- Host expanded search documentation on Help, including:
  - Plain keywords, `+` required terms, `-` excluded terms, implicit OR behavior (as today).
  - **Full structured filter reference**: every supported tag with **short form** (e.g. `ar:`) and **long alias** (e.g. `artist:`), grouped logically (note dates, content metadata, booleans, etc.).
  - Quoted multi-word values, boolean `y`/`n` filters, and how warnings behave for unknown/invalid tags.
  - **Concrete query examples** (copy-pastable patterns, edge cases called out briefly).
- **Search screen**: no inline tips block (tips live only on Help once this story ships; tips were removed ahead of Help implementation to reduce density).
- **Search bar shortcut (capsule)** on the Search screen:
  - A pill/capsule control labeled **Search Tips** sits **inside or flush-right** in the search field row, aligned with the existing clear affordance so layout stays balanced on small widths.
  - The capsule is **visible only when** the search `TextInput` **has focus** and the query string is still **empty** (`length === 0`). It **hides as soon as** the user enters **any first character** (including a leading space—treated as “has started typing”).
  - Tapping the capsule **navigates to Help** with the **search reference section** in view (deep link, scroll target, or dedicated Help sub-route—implementation choice; must land on the structured search content, not a generic top of Help).
  - When the field is blurred or the query is non-empty, the capsule is not shown (empty + blurred → no clutter in the default list view).

## Out of scope

- Changing search parser semantics or adding new filter types (covered by other stories unless explicitly pulled in).
- Full app-wide i18n of Help copy (may stay English-only in V1 unless coordinated with V1.26).

## Acceptance Criteria

1. Debug entry is removed from the app shell; users reach **Help** instead (exact tab order / icon labels as agreed in UX pass).
2. Help screen presents scrollable sections: overview, operators, structured filters (short + long for each tag supported in V1), examples, troubleshooting (e.g. unknown filter warnings).
3. Content stays in sync with `query-parser` / product rules: when tags change, Help is updated in the same PR or a documented follow-up.
4. Search screen shows no “Search tips” card; layout remains readable (spacing before results list).
5. **Search Tips** capsule: meets visibility rules above; does not overlap the clear button (clear appears only when query non-empty, so no conflict in the empty-focused state); meets minimum touch target / accessibility (role `button`, label e.g. “Open search tips in Help”).
6. `npm run lint` passes.

## Minimum Test Plan

- Open Help from the new entry; confirm no Debug route remains reachable from production navigation.
- Spot-check a sample of short/long filter pairs against parser tests or `v1-25` tag list.
- Search screen: verify no tips block; run a query with structured tags and warnings still visible when applicable.
- Search bar: focus empty field → capsule appears; type one character → capsule disappears; blur → capsule hidden; tap capsule (when visible) → Help opens at search documentation.

## References

- Parser and tag list: `src/features/search/services/query-parser.ts`, story `v1-25-add-structured-search-tags-with-quoted-values.md`.
- Prior inline UI: search tips were removed from `search-screen.tsx` in favor of this story.
