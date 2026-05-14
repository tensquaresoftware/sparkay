# Story V1.33 - Home header brand: SPARKÆ wordmark with sparkles icon

## Status

backlog

## Why this story now

The Home orange header shows a plain **Sparkae** title. Aligning the visible brand with the product name **SPARKAE** while replacing the trailing **A + E** with a single **Æ** (ash / “E dans le A”) sharpens identity. Pairing the title with the existing **three-star / sparkles** motif (already used elsewhere for “inspiration”) gives a simple **logo-like** lockup without introducing a separate image asset in V1.

## User Story

As a producer opening the app,  
I want the Home header to show a clear **SPARKÆ** wordmark with a tasteful **sparkles** accent,  
so the brand feels intentional and consistent with the app’s creative positioning.

## Scope

### Typography

- In the **Home** sticky header title area, render the product name as **SPARKÆ**: the letters **SPARK** plus the Unicode ligature **Æ** (`U+00C6`, Latin capital letter AE) replacing the final **A** and **E** of “SPARKAE”.
- Preserve current header styling intent (**uppercase look**, weight, letter-spacing) unless a small tweak is needed for balance with the new glyph; ensure **Æ** is legible on **iOS and Android** default system fonts at the header size.

### Sparkles “logo” treatment

- Use the **Ionicons `sparkles`** icon (three-star burst already used in Search for inspiration) as a **decorative** element integrated with the title—e.g. beside the wordmark (leading or trailing) or nested in a compact row—so the block reads as a **simple logo lockup**, not a second interactive control.
- Icon color should harmonize with the orange header (reuse patterns such as `UIColors.neutral.white` / inactive tints as appropriate); avoid competing with the mode-toggle icons on the right.

### Accessibility

- Expose a sensible **`accessibilityLabel`** for the combined lockup (e.g. “Sparkae, home” or product-approved phrasing) so VoiceOver / TalkBack do not mis-read **Æ** awkwardly.

## Out of scope

- Replacing the in-app name in **every** screen or marketing asset (this story is **Home header only** unless explicitly extended).
- Custom vector logo files or animated marks.
- Changing slogan copy (“Fan your creative spark !”).

## Acceptance Criteria

1. Home header displays **SPARKÆ** (capital **SPARK** + **Æ**) with correct Unicode rendering on iOS and Android.
2. **Sparkles** icon appears as part of the title/logo treatment per scope; layout does not overlap mode toggles or safe areas.
3. Accessibility label for the branded header group is set and verified on one device per platform.
4. No regression to sticky header behavior or scroll; `npm run lint` passes.

## Minimum Test Plan

- Visual check Home header: light + dark theme, small device width.
- VoiceOver / TalkBack: focus header, confirm label.
- Compare with Search sparkles usage for visual consistency (not identical layout required).

## References

- `src/features/home/screens/home-screen.tsx` (`headerTitle`, `headerContent`).
- Search header sparkles reference: `src/features/search/screens/search-screen.tsx` (`Ionicons` `sparkles`).
