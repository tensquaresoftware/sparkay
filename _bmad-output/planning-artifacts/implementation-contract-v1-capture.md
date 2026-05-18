# Implementation Contract - V1 Capture Form

Status: Active  
Scope: Mandatory for implementation of V1.3 and V1.4  
Owner: Product + Dev (single source of truth before coding)

## 1) Language and Naming Rules

- V1 UI language: English.
- Code language: English.
- UI label for the main description field: `Event *` (no internal acronym in UI).
- Internal wording allowed in docs: EMI/MEI, but UI must stay user-facing.

## 2) Required Fields (Strict Order)

### Musical event (first block in UI)

1. Event (description) *
2. Start Time *
3. End Time *

### Track info (second block)

4. Artist *
5. Title *

Validation rules:
- All required fields above are blocking if empty.
- Time fields required format: `mm:ss` or `hh:mm:ss`; End Time must be greater than Start Time.
- Event placeholder text: `Describe the musical event of interest`.

Required field example placeholders:
- Artist: `ASC`
- Title: `Empty Words`
- Start / End: `2:09` / `2:41`
- Event: `Three long, descending notes of electronic choirs with an unstable texture, inspiring in me a strong feeling of melancholy`

## 3) Optional Fields (Strict Order)

Inside **Optional info** collapsible (collapsed by default):

1. Album
2. Genre
3. Track Number
4. Duration
5. Tempo (BPM)
6. Label
7. Year
8. Grouping (checkboxes)
9. Web Link (field `webLink`; FR: Lien Web)
10. Comments

Optional field placeholders:
- Track Number: `Example: 8`
- Duration: `mm:ss or hh:mm:ss`
- Tempo (BPM): `Example: 77`
- Label: `Example: Auxiliary`
- Year: `Example: 2025`
- Web Link: `https://… (YouTube, Spotify, Bandcamp…)`

Optional validation:
- Duration format (if present): `mm:ss` or `hh:mm:ss`.
- Web Link (if present): `http://` or `https://` URL after trim.
- Optional fields never block save when empty (including Album and Genre).

## 4) Grouping Contract

- Grouping UI type: checkboxes.
- Allowed values only:
  - Compilation
  - Mix
- No `Playlist` and no `Remix` in grouping.

## 5) Behavioral Contract

- Optional section must be collapsed by default.
- Save is the dominant action.
- Error messages must be explicit and field-level.
- `Event` and `Comments` are distinct fields.
- Quick capture scenario: user may save with only Artist + Title + Musical event fields filled.

## 6) Anti-Divergence Guardrails (Mandatory)

Before implementing any story touching capture fields:
1. Re-read this contract.
2. Confirm PRD, Epics, UX, and readiness reference the same field sets/order.
3. If mismatch exists, update docs first, then implement.
4. Add or update tests/checklist against this contract.

Definition of done for capture-related stories:
- UI order matches this contract exactly.
- Validation rules match this contract exactly.
- Planning artifacts are synchronized with this contract.
