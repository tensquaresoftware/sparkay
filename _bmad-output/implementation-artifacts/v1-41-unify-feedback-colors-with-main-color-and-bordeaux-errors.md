# Story V1.41 - Unifier succès (main color) et erreurs (bordeaux)

## Status

done (implemented 2026-05-15)

## Why this story now

Après V1.40, les tokens `mainColor*` existent mais les **feedbacks** utilisent encore un **vert fixe** (succès CSV, bannière Capture) et **deux familles de rouge** (`feedback.error` vif vs `danger.soft` bordeaux). Cette story aligne l’UI sur la règle produit : **succès = dérivés de la couleur principale** ; **erreurs / alertes = bordeaux uniquement**, jamais confondables avec l’accent principal.

**Effet visible principal pour l’utilisateur** : la bulle verte disparaît au profit de tons orange (tant que la main color reste orange).

## User Story

En tant qu’utilisateur de Sparkay,  
je veux que les messages de succès suivent la couleur principale de l’app et que les erreurs soient clairement signalées en bordeaux,  
afin d’éviter un mélange de vert, orange et rouge incohérent.

## Scope

### 1. Abandon du vert pour les succès

- Supprimer l’usage de `UIColors.feedback.success` / `successBg` pour les retours positifs.
- Introduire des tokens dérivés de `mainColor`, par exemple :
  - `feedback.successSolid` → `mainColor` + texte blanc (bannière Capture après save) ;
  - `feedback.successMuted` → fond `mainColorSurface`, bordure/texte `mainColor` ou `mainColorPressed` (bulle import CSV Database).
- Écrans : `capture-screen.tsx`, `system-database-screen.tsx` ; grep `feedback.success` pour exhaustivité.

### 2. Palette bordeaux unique pour erreurs et alertes

- Unifier `feedback.error` / `errorBg` et `danger.soft` / `softPressed` vers une palette **bordeaux** cohérente (référence Debug : `#C13E3E`, `#A73737`).
- Remplacer le rouge vif `#C83434` là où il sert les erreurs utilisateur.
- Conserver le bordeaux pour : échec import CSV, panneau erreur formulaire, bannière Search, boutons Debug, actions destructrices Database, etc.
- **Pas de rouge** dans les options de couleur principale (inchangé).

### 3. Capture — champs obligatoires incomplets

- Bordures et textes d’erreur de validation : bordeaux **distinct** de `mainColor` et des bordures d’accent des sections (TRACK INFO / MUSICAL EVENT).
- Vérifier en thème clair et sombre.

### 4. Nettoyage tokens

- Déprécier ou retirer `feedback.success` / `successBg` verts si plus utilisés.
- Documenter dans `theme.ts` : `feedback.*` erreur = sémantique fixe (hors main color).

## Out of scope

- Sélecteur de couleur dans Settings (V1.39).
- Palettes bleu, violet, etc. (V1.39) — cette story valide le comportement avec **orange** uniquement.
- Splash bleu, liens `linkPrimary`, cartes `recent` neutres.

## Dependencies

| Story | Lien |
|-------|------|
| **V1.40** | Obligatoire — tokens `mainColor*` et `useMainColor()` |

## Acceptance Criteria

1. Import CSV réussi : bulle **plus verte** — tons `mainColor` / `mainColorSurface`.
2. Sauvegarde note Capture : bannière succès en **mainColor** (plus vert `#1F7A1F`).
3. Toutes les erreurs / alertes utilisateur visibles en **bordeaux** unifié (plus de rouge vif `#C83434` pour ces cas).
4. Debug et zone danger Database utilisent la **même** famille bordeaux que les erreurs formulaire.
5. Champs Capture incomplets : bordure bordeaux, non confondable avec l’accent `mainColor` des sections.
6. Aucune régression fonctionnelle (import, validation, debug preview erreur).
7. `npm run lint` passe.

## Minimum Test Plan

- Import CSV OK → bulle orange/ton principal (pas verte).
- Import CSV KO (preview Debug) → bulle bordeaux.
- Capture : submit incomplet → bordures bordeaux ; save OK → bannière mainColor.
- Debug : boutons bordeaux inchangés de rôle, teinte alignée erreurs.
- Search : bannière avertissement si applicable → bordeaux.

## References

- `src/constants/theme.ts` — `feedback.*`, `danger.*`
- V1.40 — `useMainColor()`
- `docs/inputs/notes-guillaume.md`
- UX spec §3.2 — mettre à jour (succès = main color ; erreur = bordeaux)
