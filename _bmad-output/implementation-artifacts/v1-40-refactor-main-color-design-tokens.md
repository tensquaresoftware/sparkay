# Story V1.40 - Refactoriser les tokens « main color » (fondations)

## Status

done (implemented 2026-05-15)

## Why this story now

Avant de corriger les bulles vertes, d’unifier le rouge ou d’ajouter un sélecteur de couleur dans Settings, le code doit exposer une **couleur principale nommée de façon neutre** (`mainColor` et dérivés), sans doublons hex, et prête pour un thème dynamique (V1.39). Aujourd’hui tout est nommé `brand` / `inactiveOnOrangeBar` et certaines valeurs (`#FF6600`, `#FFE8D6`) sont déclarées deux fois (`brand` + `noteCards.matching`).

Cette story est **invisible pour l’utilisateur** si elle est bien exécutée : l’app reste orange mandarine partout.

## User Story

En tant que développeur / mainteneur de Sparkay,  
je veux une couche de tokens **main color** claire et dédupliquée,  
afin de pouvoir faire évoluer les feedbacks et le choix utilisateur sans refactor massif ultérieur.

## Scope

### Renommage sémantique (`brand` → `mainColor`)

Introduire (ou migrer vers) des tokens explicites, par exemple :

| Ancien | Nouveau (proposition) |
|--------|------------------------|
| `UIColors.brand.primary` | `mainColor` |
| `brand.primaryPressed` | `mainColorPressed` |
| `brand.headerBorder` | `mainColorBorder` |
| `brand.secondary` | `mainColorSurface` |
| `brand.secondaryDark` | `mainColorSurfaceDark` |
| `icon.inactiveOnOrangeBar` | `mainColorSubdued` |
| `noteCards.matching.backgroundPressed` | `mainColorSurfacePressed` |

Les `noteCards.matching.band` / `background` **référencent** ces tokens (plus de hex dupliqués).

### Déduplication et neutres

- Éliminer les hex répétés entre `brand`, `matching`, `neutral` là où c’est une simple copie.
- Rapprocher les 2 couleurs locales Help (`#D8DDE5`, `#F1F3F6`) de tokens neutres existants ou nouveaux `surface.*` si justifié.
- **Ne pas** modifier les palettes `Colors.light` / `Colors.dark` ni `noteCards.recent` (gris/noir) sauf alias explicites sans changement visuel.

### Infrastructure pour V1.39

- Fichier `src/constants/main-color-palettes.ts` (ou équivalent) avec palette **orange** par défaut = valeurs actuelles.
- `MainColorProvider` + hook `useMainColor()` retournant la palette active (orange uniquement dans cette story).
- Remplacer les usages directs de `UIColors.brand.*` par le hook ou des alias documentés.

### Documentation

- Mettre à jour `ui-preview.html` (noms de tokens) si le fichier est maintenu.
- Commentaire court dans `theme.ts` : neutres = fixes ; `mainColor*` = personnalisable en V1.39.

## Out of scope

- Changer le vert des bulles de succès (V1.41).
- Changer les rouges d’erreur (V1.41).
- UI Settings / picker / persistance utilisateur (V1.39).
- Nouvelles teintes (bleu, violet, etc.).

## Dependencies

| Story | Lien |
|-------|------|
| — | Aucune dépendance bloquante ; **première story de la série couleurs** |

## Acceptance Criteria

1. Plus aucune référence obligatoire à `UIColors.brand` dans le code applicatif (alias de compat temporaire acceptés avec `@deprecated` si migration progressive).
2. `noteCards.matching` n’a plus de hex dupliqués de `mainColor` / `mainColorSurface`.
3. `useMainColor()` (ou équivalent) fournit la palette orange actuelle à tous les écrans qui utilisaient `brand.*`.
4. **Aucune régression visuelle** sur iOS/Android (orange inchangé) — validation manuelle Home, Capture, Search, System, Note detail, onglets.
5. `npm run lint` passe.

## Minimum Test Plan

- Parcours visuel complet en thème clair et sombre (comparaison avant/après sur captures si besoin).
- Grep : aucun `#FF6600` hors définition de palette orange.
- Smoke : sauvegarde note, recherche, import CSV (comportement inchangé ; couleurs encore orange + vert/rouge actuels).

## References

- `src/constants/theme.ts`
- Inventaire usages : ~14 fichiers consommant `UIColors.brand.*`
- Prérequis pour V1.41 et V1.39
