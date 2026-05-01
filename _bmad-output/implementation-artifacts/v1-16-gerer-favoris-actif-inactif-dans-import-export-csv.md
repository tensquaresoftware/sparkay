# Story V1.16 - Gerer l'etat Favori actif/inactif dans l'import/export CSV

## Statut

review

## Pourquoi cette story maintenant

L'import/export CSV est deja en place mais ne couvre pas explicitement le statut favori. Pour assurer une vraie portabilite des donnees, l'etat favori doit etre serialise et restaure proprement.

## User Story

En tant que producteur,  
je veux exporter et reimporter l'etat Favori (actif/inactif) via CSV,  
afin de conserver mes marqueurs favoris apres migration ou restauration.

## Portee

- Etendre le schema CSV avec une colonne `favorite` (ou nom equivalent decide).
- Exporter la valeur favori pour chaque note.
- Importer cette valeur et restaurer l'etat dans la base locale.
- Definir une normalisation robuste des valeurs importees (ex: `1/0`, `true/false`, `yes/no`).
- Utiliser un format CSV unique avec colonne `favorite` obligatoire.

## Hors portee

- Synchronisation cloud des favoris.
- Nouvelles metriques d'usage des favoris.
- Refonte complete du format CSV existant.

## Acceptance Criteria (techniques)

1. Le CSV exporte contient une colonne dediee a l'etat favori.
2. Une note favorite est exportee avec un indicateur actif fiable.
3. L'import restaure correctement l'etat favori actif/inactif pour chaque ligne valide.
4. Un CSV sans colonne favori est rejete avec un message d'erreur explicite.
5. Les valeurs invalides de favori sont gerees selon une regle explicite (erreur ou fallback documente).
6. Apres import, les coeurs en UI refletent immediatement l'etat restaure.
7. Comportement coherent iOS/Android et Light/Dark.
8. `npm run lint` passe apres implementation.

## Plan d'implementation (suggestion)

1. Mettre a jour la generation CSV (`csv-export`) avec colonne favori.
2. Etendre le parse/validation CSV (`csv-import`) avec regles de normalisation.
3. Adapter les operations DB pour persister l'etat favori lors de l'import.
4. Rafraichir `favorite-notes-store` apres import pour synchro UI immediate.
5. Documenter la nouvelle colonne dans les aides/import specs.

## Test Plan minimum

- Exporter un dataset mixte (favori actif + inactif), verifier contenu CSV.
- Reimporter ce CSV dans une base vide, verifier restitution exacte des favoris.
- Importer un CSV sans colonne favori, verifier rejet explicite.
- Importer un CSV avec valeurs favoris invalides, verifier comportement attendu.
- Verifier coherence visuelle des coeurs en Home/Search/Note apres import.

## Definition of Done story

- AC 1 a 8 valides.
- Tests manuels executes.
- Lint OK.

## Dev Agent Record

### Completion Notes

- Export CSV etendu avec la colonne `favorite`.
- Export aligne sur l'etat reel des favoris en base (lookup des `favorite_notes`).
- Import CSV en format unique avec colonne `favorite` obligatoire.
- Normalisation/validation favorite prise en charge pour `true/false/1/0/yes/no/y/n/oui/non`.
- Import persiste les favoris en base au moment de l'insertion des notes.
- Synchronisation UI immediate apres import via refresh du store favoris.
- Verification technique executee: `npm run lint` OK.

### File List

- `src/features/tools/services/csv-export.ts`
- `src/features/tools/services/csv-import.ts`
- `src/data/db/notes-db.ts`
- `src/features/notes/store/favorite-notes-store.ts`
- `src/features/tools/screens/tools-screen.tsx`

### Change Log

- 2026-05-01: implementation V1.16 (favoris actif/inactif dans import/export CSV, format unique sans retro-compatibilite legacy).
