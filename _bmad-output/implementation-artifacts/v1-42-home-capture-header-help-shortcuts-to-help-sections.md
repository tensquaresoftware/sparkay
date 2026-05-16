# Story V1.42 - Home and Capture header help shortcuts to Help sections

## Status

done

## Why this story now

Producers on **Home** and **Capture** sometimes need product guidance without hunting the **Help** tab. A discreet **help-circle** control in the main-color header (left side), matching existing header icon patterns, should jump straight to the right Help accordion—same idea as the Search **Search Tips** capsule → `/help?section=search`.

## User Story

As a producer on **Home**,  
I want a **Help** icon in the title bar,  
so I can open **About Sparkae** in one tap.

As a producer on **Capture**,  
I want the same **Help** icon in the title bar,  
so I can open **Capture Help** in one tap (content may still be a stub until V1.43).

## Scope

### UI — Home and Capture headers

- Add a **Pressable** with `Ionicons` **`help-circle`** on the **left** of the header bar (mirror Search header affordances: subdued inactive tone on main-color bar, white when “active” if ever needed—default subdued like pagination icons on Home).
- **Home**: preserve centered **Sparkae** brand lockup and right-side mode toggles; place Help on the **left** without breaking layout on narrow widths (hit slop ≥ 8).
- **Capture**: same left Help control alongside existing sticky header title/back affordances (align with Capture header structure).
- `accessibilityLabel`: e.g. `Help` / `Open About Sparkae help` on Home; `Open Capture help` on Capture.

### Navigation — deep link to Help accordions

- **Home** tap → `router.push({ pathname: '/help', params: { section: 'about' } })` (or equivalent using `APP_ROUTES.help`).
- **Capture** tap → same with `{ section: 'capture' }`.
- Reuse the **tab Help route** only (`/help`), not `/tools/*`.

### Help screen — route params (extend existing)

Today `HelpScreen` honors `?section=search` (expands Search Help, scrolls). Extend `syncAccordionStateFromRoute` (and pending scroll if needed) for:

| `section` value | Accordion expanded | Scroll target |
|-----------------|-------------------|---------------|
| `about` (or absent default for this story’s Home link—prefer explicit `about`) | **About Sparkae** only | About header |
| `capture` | **Capture Help** only | Capture header |
| `search` | (unchanged) | Search Help |

- Opening one parent accordion **collapses** the others (same mutual-exclusion rules as today).
- Optional: scroll-into-view after expand (same `InteractionManager` / `measureLayout` pattern as search).

### Out of scope

- Writing **Capture Help** copy (see **V1.43**).
- Help icon on Search (already has Search Tips capsule) or System sub-pages.
- i18n of labels (V1.26).

## Acceptance Criteria

1. **Home** header shows **help-circle** on the **left**; tap opens Help with **About Sparkae** expanded and other parent accordions collapsed.
2. **Capture** header shows **help-circle** on the **left**; tap opens Help with **Capture Help** expanded.
3. Navigation uses **`/help`** with `section` query param; no regression to Search Tips → `section=search`.
4. Icons respect main-color header contrast (subdued on bar, readable touch target).
5. `npm run lint` passes; manual check on iOS (Android parity).

## Minimum Test Plan

- Home → Help icon → Help tab opens, About accordion open, scroll reasonable.
- Capture → Help icon → Capture Help accordion open (stub copy visible).
- Search Tips capsule still opens Search Help section.
- Header layouts: iPhone SE width — no overlap of brand/title and Help icon.

## Dependencies

- **V1.37** — Help tab route.
- **V1.38** — About / Search / Capture accordion shells on Help.

## References

- `src/features/home/screens/home-screen.tsx` — header layout, mode toggles.
- `src/features/capture/screens/capture-screen.tsx` — sticky header.
- `src/features/search/screens/search-screen.tsx` — `router.push({ pathname: '/help', params: { section: 'search' } })`.
- `src/features/help/screens/help-screen.tsx` — `useLocalSearchParams`, accordion state.
- `src/shared/constants/app-routes.ts` — `APP_ROUTES.help`.
