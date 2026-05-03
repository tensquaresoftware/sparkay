# Story V1.13 - Polish pagination et gestion des états limites

## Statut

review

## Pourquoi cette story maintenant

La story V1.12 pose le socle de pagination. Cette story fiabilise l’expérience avec les cas limites réels (suppression, changement de filtre, pages vides, focus de retour), pour éviter une UX instable.

## User Story

En tant que producteur,  
je veux une pagination robuste même quand les données changent,  
afin de garder un flux de navigation fiable pendant ma session.

## Portée

- Ajuster automatiquement la page courante quand le dataset change.
- Gérer les cas:
  - suppression d’une note sur la dernière page,
  - changement de requête/filtre en Search,
  - retour détail -> liste avec page devenue invalide.
- Garantir une expérience claire si le nombre de pages diminue.
- Vérifier cohérence focus/vignette en mode pagination.

## Hors portée

- Nouvelles fonctionnalités de tri.
- Chargement distant/pagination serveur.
- Refonte UI complète de Home/Search.

## Acceptance Criteria (techniques)

1. Si la page courante devient invalide, l’app se repositionne sur une page valide (sans crash).
2. Après suppression d’une note, la pagination reste cohérente (pas de page vide non gérée).
3. Après changement de query/filtre, la pagination se recalcule correctement.
4. Retour depuis détail vers liste conserve un état cohérent (page + focus).
5. Les boutons de pagination inactifs sont visuellement explicites.
6. Aucun impact sur performance perçue du mode scroll infini.
7. Comportement cohérent iOS/Android, Light/Dark.

## Plan d’implémentation (suggestion)

1. Centraliser la logique de recalcul de page active.
2. Ajouter des garde-fous sur bornes (`minPage`, `maxPage`).
3. Renforcer le contrat de retour détail -> liste en pagination.
4. Ajouter tests manuels ciblés sur edge cases.

## Test Plan minimum

- Aller en dernière page puis supprimer une note -> vérifier repositionnement correct.
- Appliquer un filtre réduisant fortement les résultats -> vérifier page active valide.
- Ouvrir détail depuis page N puis retour -> page/focus cohérents.
- Vérifier états disabled des boutons première/dernière/pages.
- Vérifier que le mode scroll infini reste intact.

## Definition of Done story

- AC 1 à 7 validés.
- Tests manuels exécutés.
- Lint OK.

## Dev Agent Record

### Completion Notes

- Pagination : reset page 1 uniquement au changement de mode liste ou de `paginationResetKey` (Search : requête / mode matching vs recent), plus au passage liste vide.
- Garde-fou bornes : `currentPage` clampée dans `[1, totalPages]` quand le nombre de pages ou d’éléments change (suppression, import, etc.) sans forcer page 1 à chaque mutation de longueur sur Home.
- Contrôles : `accessibilityState.disabled` sur les flèches + opacité renforcée sur l’état disabled pour un rendu plus explicite.
- Mode scroll infini inchangé (aucune logique pagination quand `displayMode !== 'pagination'`).
- `npm run lint` exécuté avec succès.

### File List

- `src/features/search/components/results-list.tsx`
- `src/features/search/components/pagination-controls.tsx`
- `src/features/search/screens/search-screen.tsx`

### Change Log

- 2026-05-03 : implémentation V1.13 (polish pagination, clé reset Search, clamp page, accessibilité / disabled visuel).
