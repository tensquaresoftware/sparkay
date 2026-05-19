# Story V1.25b - Android structured search parity QA

## Status

backlog

## Related delivery

- **V1.25** (`v1-25-add-structured-search-tags-with-quoted-values.md`) — **closed** on iOS; implements structured search tags.
- **Product epic** — Story 2.5 (iOS/Android retrieval parity) when scheduling platform-wide parity work.

This story does **not** block V1.25 completion.

## Why this story exists

Structured search was validated on **iPhone**. When an Android device becomes available, repeat the same manual checks to confirm parity and catch platform-specific UI issues.

## User Story

As a producer using Sparkay on Android,  
I want structured search to behave like on iOS,  
so I can retrieve notes with the same tags and operators without surprises.

## Scope

- Install/run the same app build (or EAS preview) used for iOS testing.
- Same dataset assumption: notes already imported (or re-import fixture CSV if starting clean).
- Focus on **Search** tab behavior parity with iOS (no new features).

## Out of scope

- New search syntax or parser changes (belong to follow-up feature stories).
- Automated E2E on Android (optional future work).
- Re-opening V1.25 implementation unless a defect is found.

## Acceptance criteria

1. Search with plain terms, `+` required, `-` excluded behaves as on iOS.
2. All V1 short tags and long aliases used during iOS QA behave equivalently (spot-check every tag family: dates `ny`/`nm`/`nd`/`nday`, content tags, `y` release year, `com`, booleans).
3. `c:` / `m:` accept only `y` / `n`; `compilation:` / `mix:` accept only `yes` / `no`; invalid values show the expected warning.
4. Unknown tag shows `Unknown filter: …` without breaking the query.
5. Unclosed `"` shows the closing-quote hint; app does not hang.
6. Saved queries (Recent Queries) and navigation to note detail work.
7. No regressions observed vs iOS for the scenarios above; note any Android-specific UI issues in Completion Notes.

## Definition of Done

- AC 1–7 checked on **real Android hardware**.
- Short completion note in this file (device model, OS version, build id).

## Completion Notes

_(Fill after QA on borrowed Android device.)_

## Change Log

- 2026-05-15: Created as deferred Android pass tied to V1.25 (`v1-25-qa-android-…`).
- 2026-05-16: Decoupled from V1.25 DoD; renamed to V1.25b; V1.25 closed on iOS only.
