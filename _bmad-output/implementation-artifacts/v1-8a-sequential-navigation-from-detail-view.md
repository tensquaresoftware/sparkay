# Story V1.8a - Sequential Navigation from Detail View

## Status

done

## Why this story now

Detailed note reading is functional, but browsing multiple notes is still costly (back to list -> open next). This story reduces friction by adding sequential navigation directly from the detail header.

## User Story

As a producer,  
I want to navigate to previous/next note from the detail page,  
so I can compare multiple notes quickly without breaking my creative flow.

## Validated UX decision

- The **Next note** button stays visible at end of list but becomes **disabled**.
- The **Previous / Back** behavior never gets fully blocked: at minimum, users can return to source list with focused card.

## Scope

- Add right-side button in `Note Details` header (next note).
- Keep existing left-side button (back/contextual back).
- Propagate navigation context from source list:
  - source (`home` or `search`)
  - source ordered note IDs
  - current index
  - query (for Search source)
- Handle next-button states:
  - enabled if next note exists
  - visually disabled otherwise
- Preserve card focus when returning to source list.

## Out of scope

- Server pagination or advanced virtualization.
- Circular navigation (last -> first wrap).
- Search engine changes.

## Acceptance Criteria (technical)

1. Opening detail from `Home` or `Search` initializes ordered navigation context based on displayed list.
2. Left header button supports:
   - returning to source list with card focus when "back" behavior is chosen,
   - navigating to previous note when "previous" behavior is active in context.
3. Right "next" button opens next note in source-list order.
4. At end of list, "next" remains visible but disabled and non-clickable.
5. In `Search`, query and filtered list stay preserved through sequential navigation.
6. Returning from detail preserves focus on current note in source list.
7. Active/disabled button rendering is consistent in Light/Dark.
8. No impact on create/edit/delete note flows.

## Suggested implementation plan

1. Extend detail route params with sequence context:
   - `source`, `ids`, `currentIndex`, `q`.
2. Update `onPressNote` callbacks in Home/Search to inject this context.
3. In `NoteDetailScreen`, derive:
   - `hasPrevious`
   - `hasNext`
   - `previousId`
   - `nextId`
4. Add right header button:
   - active when `hasNext`
   - disabled otherwise (distinct style + `disabled`)
5. Update left-button logic for "return to list with focus".
6. Validate compatibility with existing edit/delete behavior.

## Minimum Test Plan

- Open a note from `Home`, press "next" until list end:
  - correct progression
  - next button disabled on last note.
- Repeat from `Search` with active query:
  - order respected
  - query preserved.
- From a middle note, return to list:
  - focused card visible.
- Verify active/disabled button styles in Light and Dark.
- Verify edit/delete still works from detail.

## Risks and mitigations

- **Risk:** large navigation context in route params  
  **Mitigation:** keep only required IDs; source lists remain short (recent/filtered).
- **Risk:** source-list divergence after deletion  
  **Mitigation:** robust fallback when ID is missing (return to source list).
- **Risk:** left-button UX ambiguity (back vs previous)  
  **Mitigation:** clear icon/label and documented behavior in story.

## Dependencies

- Clickable `ResultsList` (already in place).
- Existing left-button in `NoteDetailScreen` (already in place).
- Source-list focus return support (already in place).

## Definition of Done

- AC 1 to 8 validated.
- Manual tests executed.
- Lint/test regression checks: OK.

## BMAD Sync (2026-04-29)

- Delivered and extended implementation:
  - sequential prev/next navigation from detail
  - quick first/last note navigation
  - dedicated "return to source list" button
  - preserved source context (`home/search`, ids, query, origin)
- Origin-note marker rendered in artist band (hand icon) with contextual return.
- Status moved to `Review` to trigger recommended BMAD next step: `[CR] Code Review`.

### Review Findings

- [x] [Review][Decision] Left-button behavior not aligned with original UX rule — decision: keep current UI (previous button + separate return-to-list button) and treat story as aligned to final product behavior.
- [x] [Review][Decision] Quick first/last navigation added outside initial scope — decision: officially keep this extension in V1.8a.
- [x] [Review][Patch] Return-to-list should focus current note, not origin note [`src/features/notes/screens/note-detail-screen.tsx`]
- [x] [Review][Patch] Add explicit fallback to `home` when no exploitable source context is available (`router.back()` insufficient for deep-link cases) [`src/features/notes/screens/note-detail-screen.tsx`]
