# Story V1.45 - Help: Navigation and User Interface accordions

## Status

ready-for-dev

## Why this story now

Help already documents **About Sparkae**, **Capture Notes**, **Search for Notes**, and **Backup & Transfer**, but producers still lack a single reference for **header icons** and the **title-bar gestures** that began as debug/QA shortcuts (`ScreenHeaderTitle` in `shared/dev/temp-locale-toggle.ts`). Those gestures are useful enough to keep as product behavior; they must be **documented** in Help (EN + FR) and treated as supported UX, not hidden QA tooling.

## User Story

As a Sparkae user reading the **Help** tab,  
I want two new accordions — **Navigation** and **User Interface** —  
so I understand what each header icon does on every main screen and how to use quick gestures on page titles.

## Scope

### 1. New parent accordions on Help screen

Add two **parent** accordions (same pattern as About / Capture Notes / Search / Backup):

| Accordion title (EN) | Accordion title (FR) |
|---------------------|----------------------|
| **Navigation** | **Navigation** |
| **User Interface** | **Interface Utilisateur** |

**Suggested order** (top → bottom): About Sparkae → **Navigation** → **User Interface** → Capture Notes → Search for Notes → Backup & Transfer.

- Default collapsed (match Backup / Capture unless product prefers Navigation expanded — **default collapsed**).
- Mutual exclusion when opening via header toggle (same as existing parent accordions).
- `HelpContent` types + `content-en.ts` / `content-fr.ts` + `help-screen.tsx` wiring (refs, expand state, accessibility labels).
- Optional follow-up (out of scope unless trivial): `?section=navigation` / `?section=ui` deep links — not required for V1.45.

### 2. Navigation accordion — content

Describe **icons and header controls** per screen. Use `RichTextSegment` `{ b: '...' }` for emphasis (Guillaume will review wording). Structure: short intro paragraph, then **nested sub-accordions** or bold lead-ins per screen (match Capture Notes nesting if content is long).

**Screens to cover (minimum):**

| Screen | Controls to document |
|--------|---------------------|
| **Bottom tabs** | Home, Capture (create), Search (sparkles), Help (help-circle), System (cog) |
| **Home** | List mode: infinite scroll vs paginated grid; **Help** disc → About Sparkae; title |
| **Capture** | **Help** disc → Capture Notes; title (Capture / Edit Note) |
| **Search** | Match **sparkles** + count badge; list mode toggles; search field **save query**, **clear**, **Search Tips** help capsule; title |
| **Note detail** | First / previous / **list** / next / last; **favorite** heart; title |
| **Help** | **Back** (when opened from another screen); title |
| **System hub** | Title; row **chevrons** → Settings, Database, Debug |
| **Settings** | **Back**; title |
| **Database** | **Back**; **Help** disc → Backup & Transfer; title |

Use **inactive** vs **active** (white vs subdued on main-color bar) where relevant for mode toggles.

### 3. User Interface accordion — title gestures

Document **page title** shortcuts currently implemented in `ScreenHeaderTitle`:

| Gesture | Effect |
|---------|--------|
| **Single tap** | Toggle **light ↔ dark** effective theme |
| **Double tap** | Cycle **main color** (same order as Settings swatch grid) |
| **Long press** (~400 ms) | Toggle **English ↔ French** app language |

**Implementation alignment (in scope):**

- Promote shortcuts from “temp debug” to **supported product behavior**:
  - Move flags out of `shared/dev/temp-locale-toggle.ts` into a non-dev module (e.g. `shared/constants/header-title-shortcuts.ts` or `features/settings/...`).
  - Replace QA-only `accessibilityLabel` with proper i18n strings (or hide from accessibility if titles remain `header` role on main screens — prefer honest labels in UI accordion instead).
- Remove `pointerEvents="none"` on `ScreenHeaderTitle` where it blocks gestures, **without** breaking centered title layout (Home, Capture, Search, System hub, Note detail, Help tab header, Settings, Database — at minimum all **tab root** headers and Note detail).
- Scroll position preservation on theme/locale change (`TempScreenScrollOffsetContext`) stays; rename if leaving `dev` namespace.

**Copy must state:**

- Gestures apply to the **centered page title** on supported screens (list them).
- Subtle by design; no confirmation dialog.
- Theme/language follow **Settings** persistence stores; main color follows **Settings** swatch selection (and future random modes per V1.44 if done first).

### 4. i18n

- All Help copy in `src/i18n/help/content-en.ts` and `content-fr.ts` (not `app-en` / `app-fr`).
- Extend `HelpContent` in `src/i18n/help/types.ts` with `navigation` and `userInterface` sections (+ `accessibility` keys).
- FR copy: correct accents and typography per project rules.

### 5. Draft copy for implementation (EN / FR)

Guillaume will review and may supply corrected strings; implement from `help` bundles, using structure below as the **initial** draft.

#### Navigation — EN (draft)

**Intro**

Sparkae uses a **main-color** title bar on most screens. Icons on that bar are **white** when active or **subdued** (tinted) when inactive. The **bottom tab bar** switches between the five main areas of the app.

**Bottom tabs**

- **Home** — Recent notes and shortcuts to Capture and Search.
- **Capture** — Create or edit a note.
- **Search** — Find notes with text and filters.
- **Help** — This guide.
- **System** — Settings, database tools, and advanced options.

**Home**

- **Infinite scroll** (vertical arrows) / **Paginated grid** (grid icon) — How the recent-notes list is displayed. The active mode is **white**; the other is **subdued**.
- **Help** (question mark in a disc) — Opens Help on **About Sparkae**.
- **Title (Sparkae)** — See **User Interface** for gestures on the page title.

**Capture**

- **Help** (question mark in a disc) — Opens Help on **Capture Notes**.
- **Title** — Shows **Capture** or **Edit Note** depending on context. See **User Interface** for title gestures.

**Search**

- **Sparkles** and **match count** — When your query returns results, the badge shows how many notes matched; both light up **white**. With no query or no matches, they stay **subdued**.
- **Infinite scroll** / **Paginated grid** — Same as on Home, for search results.
- **Save query** (+ in the search field) — Saves the current query to **Recent queries** (when it is not already saved).
- **Clear** (×) — Clears the search field.
- **Search Tips** (help icon in the field, when the field is empty) — Opens Help on **Search for Notes**.
- **Title** — See **User Interface**.

**Note detail**

- **Skip to first** / **Previous** / **Next** / **Skip to last** — Move within the current result set (e.g. after Search). Disabled controls are **subdued**.
- **List** (lines icon) — Return to the list you came from (Search or Home).
- **Favorite** (heart) — Toggle favorite; filled **white** when active, **subdued** when not.
- **Title** — See **User Interface**.

**Help**

- **Back** — Returns to the screen you opened Help from (when shown).
- **Title** — See **User Interface**.

**System**

- **Title** — Opens the System hub. See **User Interface**.
- **Chevron** on each row — Opens **Settings**, **Database**, or **Debug**.

**Settings**

- **Back** — Returns to System.
- **Title** — See **User Interface**.

**Database**

- **Back** — Returns to System.
- **Help** — Opens Help on **Backup & Transfer**.
- **Title** — See **User Interface**.

#### Navigation — FR (draft)

**Intro**

Sparkae affiche une barre de titre en **couleur principale** sur la plupart des écrans. Les icônes y sont **blanches** lorsqu’elles sont actives, ou **atténuées** lorsqu’elles sont inactives. La **barre d’onglets** en bas permet de passer entre les cinq zones principales de l’application.

**Onglets**

- **Accueil** — Notes récentes et raccourcis vers Capture et Recherche.
- **Capture** — Créer ou modifier une note.
- **Recherche** — Retrouver des notes par texte et filtres.
- **Aide** — Ce guide.
- **Système** — Réglages, outils base de données et options avancées.

**Accueil**

- **Défilement infini** (flèches verticales) / **Grille paginée** (icône grille) — Mode d’affichage de la liste des notes récentes. Le mode actif est en **blanc** ; l’autre est **atténué**.
- **Aide** (point d’interrogation dans un disque) — Ouvre l’aide sur **À propos de Sparkae**.
- **Titre (Sparkae)** — Voir **Interface Utilisateur** pour les gestes sur le titre.

**Capture**

- **Aide** — Ouvre l’aide sur **Notes de capture**.
- **Titre** — Affiche **Capture** ou **Modifier la note** selon le contexte. Voir **Interface Utilisateur**.

**Recherche**

- **Étincelles** et **nombre de résultats** — Lorsque la requête renvoie des notes, le badge indique combien de notes correspondent ; les deux passent en **blanc**. Sans requête ou sans résultat, ils restent **atténués**.
- **Défilement infini** / **Grille paginée** — Comme sur l’accueil, pour les résultats de recherche.
- **Enregistrer la requête** (+ dans le champ) — Ajoute la requête courante aux **Requêtes récentes** (si elle n’y est pas déjà).
- **Effacer** (×) — Vide le champ de recherche.
- **Conseils de recherche** (icône d’aide dans le champ, lorsque le champ est vide) — Ouvre l’aide sur **Rechercher des notes**.
- **Titre** — Voir **Interface Utilisateur**.

**Détail d’une note**

- **Première** / **Précédente** / **Suivante** / **Dernière** — Navigation dans l’ensemble de résultats en cours (par ex. après une recherche). Les commandes indisponibles sont **atténuées**.
- **Liste** (icône lignes) — Retour à la liste d’origine (Recherche ou Accueil).
- **Favori** (cœur) — Active ou désactive le favori ; **blanc** lorsqu’il est actif, **atténué** sinon.
- **Titre** — Voir **Interface Utilisateur**.

**Aide**

- **Retour** — Revient à l’écran depuis lequel l’aide a été ouverte (lorsqu’il est affiché).
- **Titre** — Voir **Interface Utilisateur**.

**Système**

- **Titre** — Hub Système. Voir **Interface Utilisateur**.
- **Chevron** sur chaque ligne — Ouvre **Réglages**, **Base de données** ou **Debug**.

**Réglages**

- **Retour** — Retour vers Système.
- **Titre** — Voir **Interface Utilisateur**.

**Base de données**

- **Retour** — Retour vers Système.
- **Aide** — Ouvre l’aide sur **Sauvegarde et transfert**.
- **Titre** — Voir **Interface Utilisateur**.

#### User Interface — EN (draft)

**Intro**

On supported screens, the **page title** in the main-color header responds to quick gestures. These shortcuts are meant for everyday use (not a hidden debug menu).

**Gestures**

- **Single tap** on the title — Switches the app between **light** and **dark** appearance (same result as changing theme in **Settings**, applied immediately).
- **Double tap** on the title — Cycles the **main color** through the palettes available in **Settings** (same order as the color swatches).
- **Long press** on the title — Switches the app language between **English** and **French** (independent of the **Language** control in Settings when you use this gesture).

**Where it works**

Use these gestures on the centered **title** of: **Home**, **Capture**, **Search**, **Help**, **System**, **Note detail**, **Settings**, and **Database** (when the title is shown). They do not apply to the **Back** label or to icons on the sides of the bar.

**Notes**

- There is no confirmation dialog; the change is immediate.
- After a language change, your scroll position on the current screen is preserved when possible.

#### User Interface — FR (draft)

**Intro**

Sur les écrans concernés, le **titre de page** dans la barre en couleur principale accepte des gestes rapides. Ces raccourcis sont prévus pour un usage courant (ce n’est pas un menu de debug caché).

**Gestes**

- **Appui simple** sur le titre — Bascule l’apparence **clair** / **sombre** (équivalent au thème dans **Réglages**, appliqué tout de suite).
- **Double appui** sur le titre — Fait défiler la **couleur principale** parmi les palettes proposées dans **Réglages** (même ordre que les pastilles).
- **Appui long** sur le titre — Bascule la langue de l’app entre **anglais** et **français** (indépendamment du réglage **Langue** dans Réglages lorsque vous utilisez ce geste).

**Où cela fonctionne**

Utilisez ces gestes sur le **titre** centré de : **Accueil**, **Capture**, **Recherche**, **Aide**, **Système**, **Détail d’une note**, **Réglages** et **Base de données** (lorsque le titre est visible). Ils ne s’appliquent pas au libellé **Retour** ni aux icônes sur les côtés de la barre.

**Remarques**

- Aucune boîte de dialogue de confirmation ; le changement est immédiat.
- Après un changement de langue, la position de défilement de l’écran en cours est conservée lorsque c’est possible.

## Out of scope

- New header icons or changing navigation structure.
- Documenting V1.44 random-color capsule (add a sentence in Navigation → Settings when V1.44 ships, or a tiny follow-up).
- Help deep links for the new accordions (unless added opportunistically).
- Screenshots or illustrations.

## Dependencies

| Story | Link |
|-------|------|
| **V1.37** | Help tab |
| **V1.38** | Accordion patterns |
| **V1.42** | Header Help buttons |
| **V1.43** | Capture Help copy |
| **V1.26** | i18n infrastructure (`help` bundles) |

## Acceptance Criteria

1. Help shows **Navigation** and **User Interface** / **Interface Utilisateur** parent accordions with EN and FR copy (draft above or Guillaume-approved revisions).
2. Navigation documents all rows in the scope table; bold emphasis via `RichTextSegment` / existing `HelpRichBody` patterns.
3. User Interface documents single tap, double tap, and long press on titles; copy states supported screens.
4. Title shortcuts are **productized** (not labeled as QA in code paths); gestures work on tab-root headers listed above.
5. No regression to existing Help accordions, header Help buttons, or `?section=` deep links.
6. `npm run lint` passes; manual read-through EN + FR on device.

## Tasks / Subtasks

- [ ] Extend `HelpContent` types + EN/FR bundles with navigation & userInterface sections (AC: 1–2)
- [ ] Render accordions in `help-screen.tsx` (AC: 1)
- [ ] Promote title shortcut constants; fix `pointerEvents` on titles (AC: 3–4)
- [ ] Accessibility / i18n cleanup for title pressable (AC: 4)
- [ ] Manual QA EN/FR (AC: 6)

## Minimum Test Plan

- Expand/collapse both new accordions; verify layout on small phone, dark + light mode.
- On Home: single/double/long press title → theme, color, locale change.
- Spot-check Navigation copy against real icons (Search save/clear/help, Note detail nav).
- Home Help icon still opens About; Capture → Capture Notes.

## Dev Notes

### Files (expected)

- `src/i18n/help/types.ts`
- `src/i18n/help/content-en.ts`, `content-fr.ts`
- `src/features/help/screens/help-screen.tsx`
- `src/shared/styles/screen-header-title.tsx`
- `src/shared/dev/temp-locale-toggle.ts` → relocate/rename
- Screen headers that set `pointerEvents="none"` on `ScreenHeaderTitle`

### Patterns

- Reuse `HelpRichBody`, nested capture-style sub-accordions if Navigation body is long.
- Icon names in copy are descriptive (not Ionicons glyph names) for producers.

## References

- `src/features/help/screens/help-screen.tsx`
- `src/shared/styles/screen-header-title.tsx`
- `src/shared/dev/temp-locale-toggle.ts`
- `src/features/home/screens/home-screen.tsx`
- `src/features/search/screens/search-screen.tsx`
- `src/features/notes/screens/note-detail-screen.tsx`
- `_bmad-output/implementation-artifacts/v1-42-home-capture-header-help-shortcuts-to-help-sections.md`

## Dev Agent Record

### Agent Model Used

_(filled by dev agent)_

### Completion Notes List

### File List
