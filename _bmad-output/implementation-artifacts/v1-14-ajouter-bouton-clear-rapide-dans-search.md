# Story V1.14 - Ajouter un bouton clear rapide dans la barre Search

## Statut

review

## Pourquoi cette story maintenant

La recherche est utilisée en boucle pendant les sessions. Pouvoir vider instantanément la requete evite des suppressions manuelles repetitives et accelere le cycle "tester une recherche -> effacer -> recommencer".

## User Story

En tant que producteur,  
je veux un bouton clear visible et rapide dans la barre de recherche,  
afin de vider le champ en un seul tap sans effort.

## Portee

- Ajouter un bouton clear integre dans la barre de recherche de la page `SEARCH`.
- Le bouton est positionne a l'extremite droite du champ.
- Style impose:
  - bouton rond,
  - fond orange primaire,
  - croix blanche en forme de `x`.
- Le tap vide instantanement le texte de recherche actif.
- Le comportement de la liste se met a jour immediatement apres clear.

## Hors portee

- Ajout d'une animation complexe du bouton.
- Changement de layout global de la page Search.
- Historique/recent searches.

## Acceptance Criteria (techniques)

1. La page `SEARCH` affiche un bouton clear dans la barre de recherche, aligne a droite.
2. Le bouton respecte le style: rond, orange primaire, `x` blanche.
3. Un tap sur le bouton remet la requete a chaine vide (`''`).
4. Le resultat affiche l'etat correspondant a une recherche vide sans crash.
5. Le bouton reste lisible et accessible en themes Light et Dark.
6. Aucun impact sur la navigation detail -> retour liste.
7. Comportement identique iOS et Android.

## Plan d'implementation (suggestion)

1. Etendre le composant/zone `TextInput` de `search-screen` avec une action clear droite.
2. Reutiliser les tokens de couleur existants (`UIColors.brand.primary`, `UIColors.neutral.white`).
3. Relier le clear au state de requete existant (et logique de refresh resultats).
4. Ajuster hitSlop/taille min pour confort tactile.

## Test Plan minimum

- Saisir une requete non vide, tap sur clear, verifier champ vide immediat.
- Verifier mise a jour immediate des resultats apres clear.
- Verifier affichage bouton en Light et Dark.
- Verifier ergonomie tactile (zone de tap suffisante).
- Verifier non regression du flux ouverture detail puis retour.

## Definition of Done story

- AC 1 a 7 valides.
- Tests manuels executes.
- Lint OK.

## Dev Agent Record

### Completion Notes

- Ajout d'un bouton clear rond dans la barre de recherche de `Search`, positionne a droite dans le champ.
- Le bouton applique le style demande: fond orange primaire + `x` blanche.
- Le bouton n'apparait que lorsque la requete est non vide et vide instantanement le champ au tap.
- Le champ conserve sa mise en forme et sa lisibilite Light/Dark apres integration.
- Verification technique executee: `npm run lint` OK.

### File List

- `src/features/search/screens/search-screen.tsx`

### Change Log

- 2026-05-01: implementation V1.14 (bouton clear rapide dans la barre de recherche Search).
