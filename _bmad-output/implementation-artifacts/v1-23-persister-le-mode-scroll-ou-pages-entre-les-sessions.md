# Story V1.23 - Persister le mode d'affichage Scroll/Pages entre les sessions

## Statut

review

## Pourquoi cette story maintenant

Le mode d'affichage Home/Search est utile en session, mais il revient toujours a `Scroll` au redemarrage de l'app. Cette story supprime cette friction en restaurant automatiquement la derniere preference utilisateur.

## User Story

En tant que producteur,  
je veux que mon mode d'affichage (`Scroll` ou `Pages`) soit conserve entre les sessions,  
afin de retrouver mon confort de navigation sans reconfigurer l'interface a chaque ouverture.

## Portee

- Persister le mode liste (`infinite` / `pagination`) localement sur l'appareil.
- Charger la preference au demarrage de l'app et l'appliquer a Home et Search.
- Conserver le comportement de bascule existant (icons header) sans regression.
- Definir une valeur de repli claire si aucune preference n'existe encore.

## Hors portee

- Synchronisation cloud du mode entre appareils.
- Parametrage distinct Home vs Search (une preference unique reste suffisante pour V1).
- Ajout de nouveaux modes d'affichage.

## Acceptance Criteria (techniques)

1. Lorsqu'un utilisateur selectionne `Pages`, ferme l'application puis la relance, le mode `Pages` est restaure.
2. Lorsqu'un utilisateur selectionne `Scroll`, ferme l'application puis la relance, le mode `Scroll` est restaure.
3. Home et Search restent synchronises sur la meme preference restauree.
4. En absence de preference en stockage local, l'app utilise `Scroll` par defaut.
5. Si la lecture du stockage echoue, l'app reste stable et retombe sur `Scroll`.
6. Le changement de mode reste immediat et sans crash.
7. Comportement coherent iOS/Android et Light/Dark.
8. `npm run lint` passe apres implementation.

## Plan d'implementation (suggestion)

1. Etendre `list-display-mode-store` avec initialisation asynchrone depuis stockage local (ex: AsyncStorage).
2. Persister la valeur a chaque `setListDisplayMode(...)`.
3. Exposer un indicateur de store pret (ou une strategie de fallback) pour eviter les glitches au premier rendu.
4. Verifier que Home/Search lisent bien le meme store et ne surchargent pas la preference.

## Test Plan minimum

- Basculer en `Pages`, tuer completement l'app, relancer -> `Pages` actif.
- Basculer en `Scroll`, tuer completement l'app, relancer -> `Scroll` actif.
- Verifier Home puis Search apres relance -> meme mode sur les deux ecrans.
- Simuler absence de cle en stockage -> mode `Scroll`.
- Verifier qu'une erreur de lecture/parse n'entraine pas de crash.

## Definition of Done story

- AC 1 a 8 valides.
- Tests manuels executes.
- Lint OK.

## Dev Agent Record

### Completion Notes

- Persistance du mode d'affichage ajoutee dans `list-display-mode-store` via `@react-native-async-storage/async-storage`.
- Hydratation automatique au chargement du module: lecture de la cle `sparkae:listDisplayMode`, validation de la valeur (`infinite|pagination`) puis application au store.
- Fallback robuste: en cas d'absence de valeur ou d'erreur de lecture, le mode reste `infinite` sans crash.
- Persistance ecriture: `setListDisplayMode(...)` continue de mettre a jour l'UI immediatement puis sauvegarde la preference en asynchrone.
- Ajout d'un indicateur `isHydrated` expose via `useListDisplayModeHydrated()` pour permettre un pilotage UI explicite si necessaire.
- Verification technique executee: `npm run lint` OK.

### File List

- `src/features/search/store/list-display-mode-store.ts`
- `package.json`
- `package-lock.json`

### Change Log

- 2026-05-05: implementation V1.23 (persistance du mode Scroll/Pages entre les sessions avec AsyncStorage).
