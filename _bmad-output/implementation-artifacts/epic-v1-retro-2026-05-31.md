# Epic V1 Retrospective — Sparkay Mobile MVP

**Date:** 2026-05-31  
**Facilitator:** Amelia (Developer)  
**Project lead:** Guillaume  
**Epic:** `epic-v1` — V1 implementation track (Expo / React Native)

---

## Epic summary

| Metric | Value |
|--------|--------|
| Stories total | 50 (`v1-1` … `v1-49` + `v1-25b`) |
| Done | 47 |
| Abandoned (product decision) | 3 (`v1-19`, `v1-22`, `v1-31`) |
| In progress / backlog (V1 track) | 0 |
| Retrospective | Completed this session |

**Outcome:** Sparkay V1 is a shippable local-first mobile app: capture, structured search, note detail, CSV round-trip, i18n (EN/FR), help system, System hub, branding (Sparkay), and real-device Android validation (Samsung Galaxy A16, Android 16, One UI 8.0).

---

## What went well

1. **Story-driven delivery** — Fine-grained `v1-*` stories kept scope manageable and allowed closing iOS work while deferring Android QA explicitly (`v1-25b`).
2. **Structured search** — Parser + tags + quoted values + warnings landed on iOS first; Android parity confirmed with broad manual tag coverage.
3. **Real-device Android QA** — Session at parents’ home on Galaxy A16 surfaced UI issues early; fixes (header titles, slogan layout, Capture scroll) validated same day.
4. **Help and navigation** — Contextual header help, Back stack, and tab navigation verified on Android without regressions.
5. **Product polish cluster** — i18n, main-color tokens, help accordions, CSV stable IDs, performance on large datasets, and naming (`Sparkay`) completed as a coherent V1 layer.
6. **Pragmatic descoping** — Abandoned stories (`v1-19` tags/timecodes scope, `v1-22` share, `v1-31` keyboard next-field) avoided blocking V1 core.

---

## Challenges and growth areas

1. **iOS-first, Android-second** — Several stories closed on iPhone with Android deferred; works for solo dev, but requires explicit follow-up stories (`v1-25b`) so Android debt does not get lost.
2. **Android layout edge cases** — System font scale and `adjustsFontSizeToFit` in fixed-height headers caused tiny titles; slogan clipping at default scale showed platform-specific Text layout needs.
3. **Dual tracking (product epics vs `v1-*`)** — `sprint-status.yaml` still lists product epics 1–4 with `in-progress` stories while `epic-v1` is complete; risks confusion about “what’s next.”
4. **Manual test discipline** — Strong execution on device, but checklists per story were not always consolidated (`bmad-sync-report` noted this earlier).
5. **Automated E2E** — Still optional; regression relies on manual smoke (acceptable pre-beta, limiting for velocity later).

---

## Key insights

- **Decouple platform QA from feature DoD** when hardware is unavailable — pattern used successfully for V1.25 / V1.25b.
- **Header chrome** should not fight OS accessibility font scaling — fixed scale or flexible bar height for `ScreenHeaderTitle`.
- **Android keyboard + ScrollView** needs `measureLayout` / `scrollTo`, not only iOS `scrollResponderScrollNativeHandleToKeyboard`.
- **Guillaume’s device testing** (A16, normal + enlarged font, navigation + help) is the effective release gate for V1.

---

## Readiness assessment (V1)

| Area | Status | Notes |
|------|--------|--------|
| Core flows (capture, search, detail, system) | Ready | iOS + Android smoke OK |
| Structured search parity | Ready | V1.25b done |
| Android UI polish (post-QA fixes) | Ready | Verified on A16 |
| Navigation / help / Back | Ready | Confirmed 2026-05-31 |
| Automated regression suite | Gap | Jest/RNTL planned, not V1 blocker |
| Product epics 1–4 in sprint file | Stale | Needs Correct Course or sprint refresh |
| Beta / store release | Not started | Out of V1 epic scope |

---

## Significant discoveries (plan impact)

1. **Product epic 2.5** (iOS/Android retrieval parity) is largely satisfied by V1 delivery + V1.25b — recommend **reprioritize or close** to avoid duplicate work.
2. **Post-V1 value** sits in product epics 3–4 (audio, share, analytics) and beta hardening — not in more `v1-*` polish unless bugs appear.
3. **One UI 8.5** offered on test device — optional smoke after OS upgrade; not blocking.

---

## Action items

### Process

| # | Action | Owner | Success criteria |
|---|--------|--------|------------------|
| 1 | Run **Correct Course** (`bmad-correct-course`) to align product epics 1–4 with V1 reality | Guillaume + PM agent | `sprint-status.yaml` reflects actual next work; no phantom `in-progress` |
| 2 | Mark or close **2.5** after CC review | Guillaume | Story status matches V1.25b outcome |
| 3 | Keep **one checklist** for pre-beta smoke (iOS + Android, normal + large font) | Guillaume | Single markdown checklist reused per release |

### Technical

| # | Action | Owner | Success criteria |
|---|--------|--------|------------------|
| 4 | Add targeted unit tests for `query-parser` + critical search hooks | Dev | Reduces regression risk on search changes |
| 5 | Optional: EAS build id in story completion notes | Guillaume | Traceability for device QA |
| 6 | After One UI 8.5 upgrade (optional): 15 min smoke on Home slogan + Search | Guillaume | No new layout regressions |

### Deferred / post-V1 (from abandoned + PRD)

- Share flow (`v1-22` / epic 4.2)
- Advanced tags/timecodes (`v1-19`)
- Capture keyboard next-field (`v1-31`)
- Audio loop / advanced voice (epic 4.3–4.4)

---

## Preparation for what comes next

**Recommended next BMad steps (priority order):**

1. `bmad-correct-course` — reconcile product epics vs completed V1.
2. Decide **beta milestone** (TestFlight / Play internal testing) and NFR verification on large note sets.
3. Pick **one** product epic story (e.g. `2-4`, `2-5` update, or `4-2` share) only after sprint file is truthful.

**Critical path before new feature epic:**

- [ ] Correct Course on `sprint-status.yaml`
- [ ] Pre-beta smoke checklist executed once on iOS + Android
- [ ] Tag release build in version control / EAS

---

## Team closing notes

**Alice (Product Owner):** V1 delivers the core promise — capture EMI and find ideas fast — on both platforms.

**Charlie (Senior Dev):** Technical foundation (SQLite, search parser, i18n, tokens) is solid; debt is documented, not hidden.

**Dana (QA Engineer):** Real Android hardware pass was the right gate; font-scale and keyboard issues are the kind only devices catch.

**Amelia (Developer):** Epic V1 is done; the retro’s job now is honest tracking for beta, not more V1 scope creep.

**Guillaume (Project Lead):** Confirmed navigation, help, Back, search parity, and Android fixes on Galaxy A16 — V1 ready for beta planning.

---

## References

- Sprint status: `_bmad-output/implementation-artifacts/sprint-status.yaml`
- Android QA story: `v1-25b-android-structured-search-parity-qa.md`
- Deferred work log: `deferred-work.md`
- Planning epics: `_bmad-output/planning-artifacts/epics.md`
