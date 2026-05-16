# Story V1.31 - Capture: move to next field from the virtual keyboard (native-first)

## Status

abandoned

## Why this story now

On Capture, moving from **Artist** to **Album** (and through other text fields) currently requires dismissing the keyboard or tapping the next field. Many mobile apps expose a **“Next”** action on the software keyboard so users can advance **without leaving the keyboard**. We want the same ergonomics if it can be achieved with **lightweight, mostly native** platform behavior.

## User Story

As a producer entering note metadata on Capture,  
I want to jump to the **next logical text field** from the keyboard (e.g. Artist → Album),  
so I can complete required fields faster without extra taps outside the keyboard.

## Scope

### Preferred approach (native / low custom code)

1. **Spike (short, time-boxed)** on **iOS and Android** with the current Capture stack (`TextInput` from React Native):
   - Use standard props: e.g. `returnKeyType="next"` on fields that have a successor, `returnKeyType="done"` (or appropriate) on the last field in the chain, `blurOnSubmit={false}` where needed, and `onSubmitEditing` to **focus the next field** via refs (or equivalent pattern already used in the codebase).
   - Verify what the **system keyboard** shows (e.g. return key label **Next** vs **Done**) and that **focus + keyboard** advance correctly through at least: **Artist → Album → Title** (extend to other plain text fields in visual order where it still makes sense; skip non-text controls such as pickers unless trivial).
2. Document in the story **Dev Agent Record** (or a short comment in code) any **platform differences** (iOS vs Android) and fields **excluded** from the chain and why.

### Explicitly deferred unless product re-opens

- **Custom accessory views** mimicking arrow rows above the keyboard (e.g. iOS `InputAccessoryView` with custom buttons, heavy Android workarounds): **out of scope** for this story unless the spike shows the **native return-key path is insufficient** and stakeholders explicitly approve a follow-up story with higher implementation cost (per product note: *if substantial custom code is required, demand may be dropped*).

## Out of scope

- Changing validation or field order in the form schema beyond what is needed for focus order.
- Physical keyboard / external keyboard-only optimizations (optional later).

## Acceptance Criteria

1. From **Artist**, pressing the keyboard’s **primary action** (e.g. **Next** where the OS provides it) moves focus to **Album** with the keyboard still appropriate for text entry; chain continues for agreed fields at least through **Title** (or documented end of chain).
2. Behavior verified on **both** iOS and Android (simulator or device acceptable for V1).
3. Last field in the chain uses a return action that does **not** imply another field (e.g. **Done** / dismiss or documented behavior) and does not trap focus in a broken state.
4. No regression: existing blur/validation/autocomplete behavior for Capture fields still works; `npm run lint` passes.
5. Spike outcome recorded: **native path sufficient** OR **gap documented** with recommendation **not** to build custom arrows without a new story.

## Minimum Test Plan

- Capture: Artist → Next → Album → Next → … through end of chain; back-navigation not required for this story.
- Collapsible sections: confirm Next order skips hidden fields or matches visible order (document chosen rule).
- Android + iOS smoke on return key labels and focus.

## References

- `src/features/capture/components/capture-form.tsx` (and related `Field` / input components).
- React Native `TextInput`: `returnKeyType`, `blurOnSubmit`, `onSubmitEditing`.

## Dev Agent Record

### Abandonment (2026-05-16)

- **Prototype:** Artist → Album → Title via `returnKeyType` + `onSubmitEditing` (reverted in code).
- **Decision:** Abandoned after iPhone test — replacing **Return** with the system **Next** arrow on the virtual keyboard felt unintuitive.
- **Follow-up:** A future story could explore an **InputAccessoryView**-style **Previous / Next** toolbar above the keyboard (higher effort, especially Android). Not scheduled unless explicitly requested.

### Change Log

- 2026-05-16: Prototype Artist → Album → Title on Capture.
- 2026-05-16: Story abandoned; prototype reverted; status `abandoned`.
