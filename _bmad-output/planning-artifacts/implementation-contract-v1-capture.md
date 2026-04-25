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

1. Artist *
2. Album *
3. Track *
4. Genre *
5. Timecode *
6. Event *

Validation rules:
- All required fields are blocking if empty.
- Timecode required format: `mm:ss` or `hh:mm:ss`.
- Event placeholder text: `Describe the musical event of interest`.

Required field example placeholders:
- Artist: `ASC`
- Album: `Tales of Introspection`
- Track: `Empty Words`
- Genre: `Ambient`
- Timecode: `2:09`
- Event: `Three long, descending notes of electronic choirs with an unstable texture, inspiring in me a strong feeling of melancholy`

## 3) Optional Fields (Strict Order)

1. Track Number
2. Duration
3. Tempo (BPM)
4. Label
5. Year
6. Grouping (checkboxes)
7. Comments

Optional field placeholders:
- Track Number: `Example: 8`
- Duration: `mm:ss or hh:mm:ss`
- Tempo (BPM): `Example: 77`
- Label: `Example: Auxiliary`
- Year: `Example: 2025`

Optional validation:
- Duration format (if present): `mm:ss` or `hh:mm:ss`.
- Optional fields never block save when empty.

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
