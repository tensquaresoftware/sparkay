# Story V1.12 - Ajouter un mode Pagination avec toggle dans Home et Search

## Statut

review

## Pourquoi cette story maintenant

Le mode scroll continu fonctionne bien, mais certains usages gagnent en lisibilité avec des pages courtes et stables. Cette story introduit un mode pagination activable à la demande, sans supprimer le scroll infini.

## User Story

En tant que producteur,  
je veux basculer entre scroll infini et pagination dans Home/Search,  
afin d’adapter la navigation des notes à mon confort de lecture.

## Portée

- Ajouter un bouton de bascule dans le header de Home et Search.
- Deux modes disponibles:
  - Scroll infini (comportement actuel)
  - Pagination
- En mode pagination:
  - 3 vignettes par page,
  - contrôles de page `1, 2, 3, ...`,
  - accès direct première et dernière page.
- Placer les contrôles sous la 3e vignette (bas de liste visible).
- Conserver le mode actif pendant la session.

## Hors portée

- Persistance du mode entre redémarrages app.
- Personnalisation du nombre de vignettes par page.
- Tri/filtrage avancé dédié à la pagination.

## Acceptance Criteria (techniques)

1. Home et Search affichent une action header pour changer de mode d’affichage.
2. Le mode Scroll infini conserve le comportement existant.
3. Le mode Pagination affiche exactement 3 vignettes par page.
4. Les contrôles de pagination permettent:
   - aller à une page donnée,
   - aller à la première page,
   - aller à la dernière page.
5. Les contrôles sont rendus sous les vignettes listées.
6. Le changement de mode est immédiat et sans crash.
7. Navigation vers détail depuis les deux modes reste fonctionnelle.
8. Comportement cohérent iOS/Android, Light/Dark.

## Plan d’implémentation (suggestion)

1. Introduire un state de mode liste partagé Home/Search.
2. Créer un composant de contrôle pagination réutilisable.
3. Adapter `ResultsList` pour supporter deux stratégies d’affichage.
4. Calculer `pageCount`, `currentPageItems`, `first/last`.
5. Conserver compatibilité avec le flux détail existant.

## Test Plan minimum

- Basculer mode sur Home, vérifier rendu instantané.
- Basculer mode sur Search, vérifier rendu instantané.
- Vérifier 3 cartes exactes par page en mode pagination.
- Tester boutons page index + première + dernière.
- Ouvrir une note depuis chaque mode, retour sans crash.
- Vérifier rendu controls en Light/Dark.

## Definition of Done story

- AC 1 à 8 validés.
- Tests manuels exécutés.
- Lint OK.

## Dev Agent Record

### Completion Notes

- Implémentation d'un mode d'affichage partagé `infinite/pagination` entre Home et Search, actif pendant la session.
- Ajout de contrôles de pagination compacts réutilisables, avec navigation première/précédente/suivante/dernière, pages numériques et `...` contextuels.
- Affichage strict de 3 vignettes par page en mode pagination, avec contrôles rendus sous la liste.
- Ajout d'actions de bascule de mode dans les headers Home/Search via pictos dédiés (`swap-vertical-outline` pour Scroll, `grid` pour Pages) avec état actif/inactif par couleur.
- Stabilisation UX pagination: réduction des retours à la ligne sur Album/Titre/Genre (`numberOfLines=1`, ellipsis tail), évitant les décalages verticaux perturbants.
- Ajustements de compacité et d'alignement horizontal de la barre de pagination pour iPhone.
- Vérification technique exécutée: `npm run lint` OK.

### File List

- `src/features/search/store/list-display-mode-store.ts`
- `src/features/search/components/pagination-controls.tsx`
- `src/features/search/components/results-list.tsx`
- `src/features/home/screens/home-screen.tsx`
- `src/features/search/screens/search-screen.tsx`
- `_bmad-output/planning-artifacts/ui-preview.html`

### Change Log

- 2026-05-01: implémentation V1.12 (toggle Scroll/Pagination Home+Search, pagination 3 cartes/page, contrôles compacts et ajustements UX associés).
