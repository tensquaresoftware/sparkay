# Story V1.6 - Search assistée et historique de requêtes

## Status

done

## Why this story now

Le besoin initial de filtres rapides dédiés a évolué. La barre de recherche couvre déjà efficacement les usages de session studio (`OU` implicite, `+` requis, `-` exclusion). Le bon levier restant est de fluidifier la réutilisation de requêtes efficaces d'une session à l'autre.

## User Story

As a producer,  
I want to quickly reuse my previous successful search queries,  
so I can get back to inspiring notes without remembering the full syntax I used last time.

## Scope

- Conserver la recherche textuelle actuelle comme entrée principale (pas de filtres visuels dédiés).
- Ajouter un historique de requêtes récentes persistant entre sessions.
- Permettre de rejouer une requête en un tap depuis la page Search.
- Dédoublonner l'historique (une requête existe une seule fois, la plus récente en tête).
- Permettre de vider l'historique en un geste explicite.

## Out of scope

- Presets de requêtes.
- Autocomplete et suggestions contextuelles.
- Taxonomie de filtres UI dédiée (tags/toggles type plugin).

## Acceptance Criteria (technical)

1. La recherche actuelle (`OU` implicite, `+`, `-`) reste inchangée fonctionnellement.
2. Une action explicite `Save Current` permet d'enregistrer la requête courante (non vide), qu'elle retourne ou non des résultats.
3. L'historique est persistant entre redémarrages d'application.
4. Appuyer sur une requête récente réinjecte la requête dans la barre de recherche.
5. L'historique ne contient pas de doublons (la même requête remonte en haut).
6. L'utilisateur peut supprimer une requête sauvegardée individuellement depuis sa capsule.
7. L'utilisateur peut vider tout l'historique via `Clear All`.
8. `npm run lint` passe.

## Minimum Test Plan

- Taper une requête non vide et cliquer `Save Current`, vérifier la présence dans l'historique.
- Fermer et relancer l'application, vérifier que l'historique est conservé.
- Rejouer une requête récente en un tap, vérifier le recalcul des résultats.
- Réutiliser la même requête, vérifier qu'elle remonte en tête sans duplication.
- Supprimer une capsule individuellement, vérifier qu'elle disparaît.
- Vider l'historique avec `Clear All`, vérifier que la liste disparaît.

## Definition of Done story

- AC 1 à 8 validés.
- Vérification manuelle sur iOS/Android.
- Lint OK.

## Dev Agent Record

### Completion Notes

- Ajout d'un store dédié `search-query-history-store` avec persistence locale via Expo FileSystem.
- Sauvegarde manuelle via bouton `Save Current` (pas d'auto-save pendant la frappe).
- Ajout d'une section `Recent Queries` dans Search avec chips réutilisables.
- Ajout d'une suppression individuelle par capsule (croix) et d'une action `Clear All` (bouton capsule).
- Dédoublonnage case-insensitive et limitation de la taille d'historique.

### File List

- `src/features/search/store/search-query-history-store.ts`
- `src/features/search/screens/search-screen.tsx`

### Change Log

- 2026-05-06: Re-cadrage V1.6 (abandon filtres dédiés, focus recherche assistée + historique).
