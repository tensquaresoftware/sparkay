# Story V1.25 QA Android — Repeat structured search validation on Android

## Status

pending

## Parent

- **V1.25** — Structured search tags, quoted values, warnings (`_bmad-output/implementation-artifacts/v1-25-add-structured-search-tags-with-quoted-values.md`)

## Why this story exists

V1.25 Definition of Done calls for manual validation on **both** iOS and Android. Primary testing was executed on **iPhone only**; Android verification was deferred due to device availability.

## Goal

On a **physical Android device** (e.g. Samsung Galaxy A17 5G or equivalent), repeat the **same class of checks** already passed on iOS: structured tags, aliases, booleans, quotes, warnings, saved queries, and performance with a large imported library (~4k notes).

## Scope

- Install/run the same app build (or EAS preview) used for iOS testing.
- Same dataset assumption: notes already imported (or re-import fixture CSV if starting clean).
- Focus on **Search** tab behavior parity with iOS (no new features).

## Out of scope

- New search syntax or parser changes (belong to V1.25 or follow-up stories).
- Automated E2E on Android (optional future work).

## Acceptance criteria

1. Search with plain terms, `+` required, `-` excluded behaves as on iOS.
2. All V1 short tags and long aliases used during iOS QA behave equivalently (spot-check every tag family: dates `ny`/`nm`/`nd`/`nday`, content tags, `y` release year, `com`, booleans).
3. `c:` / `m:` accept only `y` / `n`; `compilation:` / `mix:` accept only `yes` / `no`; invalid values show the expected warning.
4. Unknown tag shows `Unknown filter: …` without breaking the query.
5. Unclosed `"` shows **Unclosed quote**; app does not hang.
6. Saved queries (Recent Queries) and navigation to note detail work.
7. No regressions observed vs iOS for the scenarios above; note any Android-specific UI issues in Completion Notes.

## Definition of Done

- AC 1–7 checked on **real Android hardware**.
- Short completion note in this file (device model, OS version, build id).
- Link or reference back to parent V1.25 story when closing.

## Completion Notes

_(Fill after QA.)_

## Change Log

- 2026-05-15: Story created (deferred Android pass for V1.25).
