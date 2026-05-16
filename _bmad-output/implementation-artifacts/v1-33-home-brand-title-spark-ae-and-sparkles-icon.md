# Story V1.33 - Home header brand: Sparkae wordmark with sparkles icon

## Status

done

## Why this story now

The Home orange header shows a plain **Sparkae** text title. A compact **sparkles** accent (already used on Search for inspiration) gives a simple logo-like lockup and aligns Home with the app’s creative positioning—without a separate image asset.

**Naming decision:** keep the standard spelling **Sparkae** (terminal **ae**, not the ligature Æ) for readability, store search, and keyboard input.

## User Story

As a producer opening the app,  
I want the Home header to show **Sparkae** with a tasteful **sparkles** accent,  
so the brand feels intentional and consistent with the rest of the app.

## Scope

### Typography

- Home sticky header title: **Sparkae** in the existing uppercase style (weight, letter-spacing, size).
- No ligature or special Unicode replacements for the name.

### Sparkles lockup

- **Ionicons `sparkles`** on **both sides** of the wordmark (symmetric lockup)—decorative only, not separate controls.
- Icon color harmonizes with the orange header (white / subdued white, consistent with Search sparkles usage).
- Layout must not overlap mode-toggle icons on the right or safe areas.

### Accessibility

- Combined lockup exposes `accessibilityLabel` (e.g. “Sparkae, home”) for VoiceOver / TalkBack.

## Out of scope

- Renaming or re-styling **every** screen (Home header only).
- Custom vector logo files or animated marks.
- Changing slogan copy (“Fan your creative spark !”).

## Acceptance Criteria

1. Home header displays **Sparkae** with standard **ae** spelling on iOS and Android.
2. **Sparkles** icons flank the title on left and right; layout does not overlap mode toggles.
3. Accessibility label on the branded header group is set.
4. No regression to sticky header or scroll; `npm run lint` passes.

## Minimum Test Plan

- Visual check Home header: light + dark theme, narrow width.
- VoiceOver / TalkBack: focus header, confirm label.
- Compare sparkles styling with Search for consistency (layout may differ).

## References

- `src/features/home/screens/home-screen.tsx`
- `src/features/search/screens/search-screen.tsx` (sparkles reference)

## Dev Agent Record

### Completion Notes

- Home header: centered lockup with `sparkles` on both sides of **Sparkae** (uppercase); standard **ae** spelling.
- `accessibilityRole="header"` and `accessibilityLabel="Sparkae, home"` on the lockup group.
- Lint OK.
- 2026-05-16: Accepted by Guillaume on iPhone; story closed.

### File List

- `src/features/home/screens/home-screen.tsx`
- `_bmad-output/implementation-artifacts/v1-33-home-brand-title-spark-ae-and-sparkles-icon.md`

### Change Log

- 2026-05-16: Story simplified—drop Æ ligature; keep Sparkae + sparkles lockup only.
- 2026-05-16: Implemented Home brand lockup; status → `done`.
- 2026-05-16: Symmetric sparkles flanking Sparkae (left + right).
- 2026-05-16: User sign-off; story closed.
