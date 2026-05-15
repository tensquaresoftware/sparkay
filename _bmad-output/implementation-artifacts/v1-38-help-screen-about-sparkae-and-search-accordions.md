# Story V1.38 - Help screen: About Sparkae, SEARCH HELP accordions, and copy refresh

## Status

done

## Why this story now

The Help tab (see **V1.37**) will surface long search documentation. **Accordions** reduce vertical scroll while keeping depth available. A short **product intro** orients new users. Copy should say **filter** (not “tag”) where we describe syntax, and section titles should match agreed capitalization.

## User Story

As a first-time producer,  
I want a **brief “what is Sparkae” block** at the top of Help,  
so I understand the app’s purpose before reading technical search docs.

As a producer learning search,  
I want **SEARCH HELP** content in **expand/collapse sections**,  
so I can open only what I need and avoid endless scrolling.

## Scope

- **Top block** (above search documentation): short Sparkae pitch — what it does, for whom (music / inspiration notes context per product vision). Suggested heading: **“About Sparkae”** (or equivalent; keep concise, English copy unless i18n story says otherwise).
- **Accordions** (implement with existing RN patterns: section headers as `Pressable`, `LayoutAnimation` or simple state; ensure accessibility `expanded`/`collapsed` where applicable):
  - **SEARCH HELP** — parent accordion containing the current search-related sections as **sub-sections** (or nested accordions if clearer). Default state: implementation choice; prefer **first section expanded** or **SEARCH HELP expanded** so the screen is not empty.
  - Reserved **CAPTURE** accordion: title **“CAPTURE”**; body placeholder (e.g. “Coming soon” or one line on what will live here) so future Capture help needs no new navigation work.
- **Rename / copy** (within SEARCH HELP content):
  - **Operators & Quotes** (title casing; fix any singular “Operator”).
  - **Filters** (replace former “Search Tips — structured filters” title).
  - Replace prose **tag:value** with **filter:value** where we describe user-facing syntax (parser code identifiers may stay internal).
- **Out of scope**: changing `query-parser` semantics or alias keys; Capture **functional** help text beyond placeholder unless product expands scope.

## Acceptance Criteria

1. Help screen shows **About Sparkae** (or chosen title) as the **first** content block below the orange header.
2. **SEARCH HELP** is an accordion; inside it, users can expand/collapse **Operators & Quotes**, **Filters** (full structured filter reference), **Examples**, and **Troubleshooting** (grouping may match current story structure).
3. **CAPTURE** accordion exists with placeholder content and does not break layout on small phones.
4. User-facing copy uses **filter:value** terminology instead of “tag:value” where applicable; section titles match the names above.
5. `npm run lint` passes; no regression to Search Tips capsule behavior (owned by **V1.37** for route; this story only adjusts in-page anchors/section ids if needed).

## Minimum Test Plan

- Help: expand/collapse each SEARCH HELP subsection; verify layout and touch targets.
- With all accordions collapsed, confirm little or no unnecessary blank space at bottom.
- Dark + light mode readability for accordion headers and borders.

## References

- Help screen: `src/features/help/screens/help-screen.tsx`.
- Parser (source of truth for filter list): `src/features/search/services/query-parser.ts`, `src/features/search/constants/search-help-tag-groups.ts`.
- Navigation / tab route: **V1.37** (implement tab before or with this story — coordinate order: V1.37 first recommended).
