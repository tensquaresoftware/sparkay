# Story V1.39 - Choisir la couleur principale (System > Settings)

## Status

done (implemented 2026-05-15)

## Why this story now

Les fondations tokens (V1.40) et la sémantique feedback (V1.41) préparent une couche **dynamique**. Cette story livre la **fonctionnalité utilisateur** : choix de la couleur principale, persistance, application globale, et mode aléatoire optionnel.

## User Story

En tant qu’utilisateur de Sparkay,  
je veux choisir la couleur principale de l’application dans **System > Settings**,  
afin de personnaliser l’interface selon mes préférences tout en conservant une lecture confortable et une cohérence visuelle entre les écrans.

## Scope

### 1. UI Settings

- Section **Couleur principale** (i18n V1.26) sur `SystemSettingsScreen`, avec langue et thème (V1.9).
- Liste fermée de palettes prédéfinies, chacune avec jeu complet de dérivés `mainColor*` (voir `main-color-palettes.ts` de V1.40).
- **Orange** = défaut, rendu identique à l’état post-V1.41.
- **Pas de rouge** dans la liste.
- Présentation : swatches + libellé accessible.

#### Palette V1

| Id | Nom (i18n) | Contrainte |
|----|------------|------------|
| `orange` | Orange (défaut) | Référence `#FF6600` |
| `blue` | Bleu | Texte blanc sur primary ≥ WCAG AA |
| `green` | Vert | Idem — succès devient vert par cohérence |
| `turquoise` | Turquoise | Idem |
| `violet` | Violet | Idem |
| `mauve` | Mauve | Idem |
| `magenta` | Magenta | Idem |
| `brown` | Brun | Idem |
| `yellow` | Jaune *(optionnel)* | Primary assez foncée + surface claire lisible ; sinon V1.1 |

### 2. Persistance et application

- Stockage local (AsyncStorage ou mécanisme aligné langue/thème).
- Application **immédiate** sans redémarrage via `MainColorProvider`.
- Seuls `mainColor*` et usages associés (en-têtes, CTA, matching cards, onglets actifs, succès V1.41) changent — **neutres** (`Colors.light/dark`, `recent` cards, gris) inchangés.

### 3. Mode couleur aléatoire au démarrage

- Option dans Settings : couleur tirée parmi la liste autorisée à chaque **cold start**.
- Choix manuel fixe **prime** lorsque l’aléatoire est désactivé.

## Out of scope

- Color picker libre / saisie hex.
- Rouge comme couleur principale.
- Refonte splash bleu.
- Re-traiter feedback vert/rouge (fait en V1.41).

## Dependencies

| Story | Lien |
|-------|------|
| **V1.40** | Obligatoire — palettes + provider |
| **V1.41** | Obligatoire — succès déjà branchés sur mainColor |
| V1.29 | Shell Settings |
| V1.26 | i18n |
| V1.9 | Thème clair/sombre/système |

## Acceptance Criteria

1. Settings propose au minimum : orange, bleu, vert, turquoise, violet, mauve, magenta, brun.
2. Choix persisté ; appliqué sans redémarrage.
3. Orange = régression nulle vs post-V1.41 sur écrans principaux.
4. Bleu (ou autre) change en-têtes, CTA, matching, succès — pas les cartes recent grises.
5. Erreurs restent **bordeaux** quelle que soit la main color choisie.
6. Mode aléatoire fonctionnel ; désactivé → couleur fixe respectée.
7. Contraste texte blanc sur chaque `mainColor` ≥ 4.5:1 ou teinte ajustée documentée.
8. `npm run lint` passe ; tests manuels iOS/Android sur orange, bleu, violet + erreur CSV + succès CSV.

## Minimum Test Plan

- Chaque couleur → parcours Home, Capture, Search, System, Database.
- Relance app → persistance.
- Erreur import → bordeaux ; succès → teinte de la main color active.
- Aléatoire : 3 cold starts ; puis fixe manuel.
- Dark mode : 2 teintes non-orange.

## References

- `src/features/tools/screens/system-settings-screen.tsx`
- `src/constants/main-color-palettes.ts` (V1.40)
- `docs/inputs/notes-guillaume.md`
