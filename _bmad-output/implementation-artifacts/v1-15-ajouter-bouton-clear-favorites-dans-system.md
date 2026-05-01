# Story V1.15 - Ajouter un bouton Clear Favorites dans la page System

## Statut

review

## Pourquoi cette story maintenant

Les favoris peuvent s'accumuler rapidement pendant les tests et l'usage quotidien. Un reset rapide des favoris depuis `SYSTEM` simplifie la maintenance et evite de devoir desactiver les coeurs un par un.

## User Story

En tant que producteur,  
je veux un bouton "Clear Favorites" dans la page `SYSTEM`,  
afin de remettre a zero tous les favoris en une action.

## Portee

- Ajouter une action `Clear Favorites` dans la section `DATABASE` (ou section dediee) de la page `SYSTEM`.
- Demander une confirmation explicite avant execution.
- Supprimer uniquement les favoris (pas les notes).
- Rafraichir immediatement l'etat visuel des coeurs dans Home/Search/Note.
- Afficher un feedback succes/erreur coherent avec les autres actions `SYSTEM`.

## Hors portee

- Historique ou annulation (undo) du clear favorites.
- Suppression selective de favoris.
- Changement de structure globale de la page System.

## Acceptance Criteria (techniques)

1. Un bouton `Clear Favorites` est visible dans la page `SYSTEM`.
2. Le bouton affiche une confirmation avant action destructive.
3. L'action vide la table/l'etat des favoris sans supprimer aucune note.
4. Apres execution, tous les coeurs apparaissent inactifs dans toutes les vues.
5. Le comportement est identique iOS/Android et Light/Dark.
6. En cas d'erreur DB, un message d'erreur est affiche et l'app reste stable.
7. `npm run lint` passe apres implementation.

## Plan d'implementation (suggestion)

1. Ajouter une operation DB dediee pour effacer tous les favoris.
2. Exposer une action dans `favorite-notes-store` pour forcer le refresh global.
3. Integrer un bouton + confirmation dans `tools-screen`.
4. Afficher un statut succes/erreur dans la zone de feedback existante.

## Test Plan minimum

- Marquer plusieurs notes en favori puis executer `Clear Favorites`.
- Verifier que les notes existent toujours.
- Verifier que les coeurs sont inactifs en Home, Search et Note detail.
- Verifier comportement apres redemarrage app (etat persiste a vide).
- Verifier message d'erreur en cas de panne simulee DB.

## Definition of Done story

- AC 1 a 7 valides.
- Tests manuels executes.
- Lint OK.

## Dev Agent Record

### Completion Notes

- Ajout d'une action `Clear Favorites` dans la zone `DANGER ZONE` de la page `SYSTEM`.
- Ajout d'une confirmation avant action destructive.
- L'action vide uniquement les favoris (pas les notes) via une operation DB dediee.
- Synchronisation immediate de l'etat des coeurs en memoire via le store favoris.
- Feedback succes/erreur affiche dans la zone de status de la page.
- Verification technique executee: `npm run lint` OK.

### File List

- `src/data/db/notes-db.ts`
- `src/features/notes/store/favorite-notes-store.ts`
- `src/features/tools/screens/tools-screen.tsx`

### Change Log

- 2026-05-01: implementation V1.15 (Clear Favorites dans SYSTEM + synchro store/DB).
