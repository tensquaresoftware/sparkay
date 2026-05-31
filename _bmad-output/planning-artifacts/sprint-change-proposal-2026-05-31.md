# Sprint Change Proposal — Post-V1 tracking alignment

**Date:** 2026-05-31  
**Author:** Correct Course workflow (Guillaume + agents)  
**Scope:** Moderate — backlog reorganization, no PRD MVP reduction  
**Trigger:** Epic V1 closed (`epic-v1: done`) while product epics 1–4 in `sprint-status.yaml` still showed phantom `in-progress` stories.

---

## 1. Issue summary

**Problem:** Two parallel story tracks diverged:

| Track | Purpose | State (2026-05-31) |
|-------|---------|-------------------|
| `v1-*` | Implementation sprint (Expo app) | **Complete** (47 done, 3 abandoned) |
| `1-*` … `4-*` | PRD epics from `epics.md` | **Stale** — several marked `in-progress` though V1 already delivered equivalent capability |

**Evidence:**

- V1.25b Android QA passed on Galaxy A16 (structured search, navigation, help, Back).
- Retro `epic-v1-retro-2026-05-31.md` documents completion and recommends this alignment.
- Stories `2-2`, `2-3`, `1-1` … still `in-progress` despite matching `v1-20`, `v1-21`, `v1-17`, etc. as `done`.

**Core issue type:** Strategic / process — tracking drift, not a technical failure.

---

## 2. Impact analysis

### Epic impact

| Epic | Before | After (approved) | Rationale |
|------|--------|------------------|-----------|
| epic-v1 | done | done | Unchanged |
| epic-1 | in-progress | **done** | Capture MVP delivered via V1; story 1.3 deferred (aligned with abandoned `v1-19`) |
| epic-2 | in-progress | **done** | Search/retrieval MVP + Android parity (`v1-25b`) complete |
| epic-3 | backlog | backlog | Post-MVP (ops, analytics, taxonomy) — unchanged |
| epic-4 | in-progress | **backlog** | CSV export done (`4-1`); share/audio/post-MVP not active |

### Story impact (product track)

**Marked `done` (V1 equivalence):**

- Epic 1: `1-1`, `1-2`, `1-4`, `1-5`
- Epic 2: `2-1`, `2-2`, `2-3`, `2-4`, `2-5`
- Epic 4: `4-1` (already done)

**Marked `abandoned` (explicit product deferral):**

- `1-3` — tag/timecode taxonomy story; superseded by V1 capture metadata scope, mirrors `v1-19` abandonment

**Marked `backlog` (was wrongly in-progress):**

- `4-2` — share; mirrors abandoned `v1-22`

**Unchanged backlog:** `3-*`, `4-3`, `4-4`, `4-5`

### Artifact conflicts

| Artifact | Change needed |
|----------|----------------|
| PRD | **None** — MVP capture + local search still valid |
| epics.md | **Optional note** — add “Implemented under V1 track” (future editorial) |
| architecture.md | **None** |
| UX spec | **None** |
| sprint-status.yaml | **Required** — this proposal |

### Technical impact

**None** — tracking-only change. No code rollback.

---

## 3. Recommended approach

**Selected: Option 1 — Direct adjustment** (sprint file + documentation)

- **Not viable:** Rollback — would destroy shipped V1 value.
- **Not viable:** MVP review / scope cut — MVP is delivered; next phase is beta + post-MVP epics.

**Rationale:** Lowest risk, restores truthful planning signal for next story (`create-story` / beta prep).

---

## 4. Detailed change proposals

### sprint-status.yaml

See applied updates in commit accompanying this document.

Summary:

```yaml
epic-1: done
1-1 … 1-2, 1-4, 1-5: done
1-3: abandoned

epic-2: done
2-1 … 2-5: done

epic-4: backlog
4-2: backlog  # was in-progress
```

### New phase label (comment only)

Add tracking comment: **Phase = post-V1 / pre-beta** — next work is beta hardening or epic 3/4 features, not more `v1-*` unless bugs.

---

## 5. Implementation handoff

| Scope | Classification | Owner | Next step |
|-------|----------------|-------|-----------|
| sprint-status sync | **Moderate** | Guillaume | ✅ Applied in this change |
| Pre-beta smoke checklist | Minor | Guillaume | Create single checklist artifact (optional) |
| Share / audio / ops epics | Major (when started) | PM + Dev | `create-story` when prioritized |

**Success criteria:**

- No product epic 1–2 stories remain `in-progress` without active dev.
- Next `bmad-sprint-status` recommends beta prep or a specific `3-*` / `4-*` story, not `1-1`.

---

## 6. Approval

**Status:** Approved implicitly by Guillaume (“OK”) to execute Correct Course after Epic V1 retro.

**Applied:** 2026-05-31 — `sprint-status.yaml` updated.
