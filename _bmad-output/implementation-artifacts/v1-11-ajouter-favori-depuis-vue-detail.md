# Story V1.11 - Ajouter l’action Favori depuis la vue détail

## Statut

review

## Pourquoi cette story maintenant

Le système de favoris existe déjà dans les listes, mais pas depuis la vue détail. Ajouter cette action réduit les allers-retours inutiles et accélère le tri des notes pendant une session.

## User Story

En tant que producteur,  
je veux pouvoir ajouter/retirer une note des favoris directement dans la vue détail,  
afin de classer mes notes sans revenir à la liste.

## Portée

- Ajouter une action Favori dans la vue détail (icône coeur).
- Afficher l’état visuel actif/inactif du favori.
- Permettre le toggle favori depuis le détail.
- Garder la cohérence visuelle Home/Search après retour.
- Rendu cohérent Light/Dark.

## Hors portée

- Tri spécifique des favoris (ordre custom).
- Filtre dédié "favoris seulement" dans Search.
- Synchronisation cloud des favoris.

## Acceptance Criteria (techniques)

1. La vue détail affiche une action coeur dans la zone validée UX (bloc `MAIN INFO` ou en-tête selon implémentation finale).
2. Le coeur reflète l’état actuel (favori / non favori) au chargement de la note.
3. Un tap sur le coeur bascule l’état favori sans recharger la page.
4. Après retour à Home/Search, la vignette de la note est cohérente avec le nouvel état favori.
5. Le comportement est identique iOS/Android.
6. Contraste et lisibilité validés en Light/Dark.
7. Aucun impact sur édition/suppression/navigation séquentielle.

## Plan d’implémentation (suggestion)

1. Réutiliser le store favoris existant (`favorite-notes-store`).
2. Brancher l’état favori courant dans `note-detail-screen`.
3. Ajouter un bouton coeur avec feedback visuel immédiat.
4. Vérifier le refresh d’état au retour vers les listes.
5. Ajouter handling d’erreur minimal si toggle échoue.

## Test Plan minimum

- Ouvrir détail d’une note non favorite -> activer coeur -> revenir liste -> état cohérent.
- Ouvrir détail d’une note favorite -> retirer coeur -> revenir liste -> état cohérent.
- Refaire le cycle depuis Home puis depuis Search.
- Vérifier rendu et contraste en Light/Dark.
- Vérifier absence de régression sur Edit/Delete depuis détail.

## Definition of Done story

- AC 1 à 7 validés.
- Tests manuels exécutés.
- Lint OK.

## Dev Agent Record

### Completion Notes

- Ajout d’un bouton coeur dans la barre de titre du bloc `MAIN INFO` de la vue détail.
- Le coeur reflète l’état favori courant au chargement et se met à jour immédiatement au tap.
- Le toggle réutilise le store existant des favoris, ce qui garde la cohérence visuelle avec Home/Search.
- Vérification technique exécutée: `npm run lint` OK.

### File List

- `src/features/notes/screens/note-detail-screen.tsx`
- `src/features/debug/screens/debug-screen.tsx`

### Change Log

- 2026-04-30: implémentation V1.11 (favori dans vue détail) + ajustement style/libellé du bouton debug.
