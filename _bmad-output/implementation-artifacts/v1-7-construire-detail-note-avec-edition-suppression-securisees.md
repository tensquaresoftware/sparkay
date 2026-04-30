# Story V1.7 - Détail note avec édition/suppression sécurisées

## Statut

done

## Pourquoi cette story maintenant

La boucle de valeur principale de Sparkae est incomplète tant que l'utilisateur ne peut pas ouvrir une vignette et relire l'intégralité d'une note capturée, surtout la description de l'événement musical d'intérêt (EMI). Cette capacité est centrale pour "retrouver des idées fraîches" en session.

## User Story

En tant que producteur,  
je veux ouvrir une note depuis une vignette (Accueil ou Recherche) pour voir son détail complet,  
afin de relire rapidement tout le contexte créatif (champs obligatoires + optionnels + EMI) et décider de la suite.

## Portée

- Navigation vers un écran détail depuis toute vignette cliquable
- Affichage de **tous les champs** d'une note :
  - obligatoires : artist, album, title, genre, startTime, endTime, description
  - optionnels : trackNumber, duration, tempo, label, year, comments, isCompilation, isMix
- Actions depuis le détail :
  - Modifier (ouvre capture pré-remplie)
  - Supprimer (confirmation explicite)
- Mise à jour des listes après suppression/modification (Accueil, Recherche, Récentes)

## Hors portée (pour cette story)

- Nouveau moteur de recherche
- Changement du schéma de base de données
- Fonctionnalités audio avancées post-MVP

## Acceptance Criteria (techniques)

1. Depuis `ResultsList` (Accueil et Recherche), un tap ouvre un écran détail avec l'identifiant de note correct.
2. L'écran détail affiche l'ensemble des champs disponibles, avec fallback lisible (`—`) quand une valeur optionnelle est vide.
3. Le bloc EMI/Description est visuellement prioritaire et immédiatement lisible (pas caché dans un repli).
4. L'action `Modifier` ouvre le flux capture en mode édition, pré-rempli avec les valeurs existantes.
5. L'action `Supprimer` demande confirmation avant exécution, puis retire la note de toutes les listes visibles sans incohérence.
6. Le retour vers Recherche conserve au minimum la requête; la conservation du scroll est traitée dans V1.8.
7. Rendu cohérent Light/Dark (contrastes lisibles sur toutes les sections du détail).
8. Comportement identique iOS/Android pour navigation, rendu et confirmations.

## Plan d'implémentation (suggestion)

1. Ajouter une route écran détail (ex. `src/app/note/[id].tsx`) + écran feature.
2. Étendre `ResultsList` pour accepter `onPressNote(note)` et déclencher `router.push`.
3. Ajouter accès DB pour récupérer une note par `id` et pour suppression ciblée.
4. Construire UI détail par sections :
   - En-tête note (artist/album/title/genre)
   - Bloc EMI (description)
   - Bloc timing
   - Bloc métadonnées optionnelles
5. Brancher action `Modifier` vers capture avec payload d'édition.
6. Brancher action `Supprimer` + refresh stores (`refreshRecentNotes`, recherche).

## Test Plan minimum

- Ouvrir une note depuis Accueil puis depuis Recherche : le même contenu doit apparaître.
- Vérifier que tous les champs optionnels remplis dans un CSV importé sont visibles en détail.
- Vérifier le fallback `—` sur champs optionnels absents.
- Supprimer une note depuis détail et confirmer sa disparition immédiate dans Accueil/Recherche.
- Modifier une note depuis détail, sauvegarder, vérifier la donnée mise à jour en retour.
- Vérifier lisibilité et contraste en Light/Dark.
- Vérifier le flux sur iOS et Android (ou simulateurs équivalents).

## Risques et mitigations

- **Risque navigation/état** : perte de contexte recherche  
  **Mitigation** : conserver query dès cette story, scroll en V1.8.
- **Risque de régression stores** : listes non rafraîchies après suppression  
  **Mitigation** : centraliser le refresh post-mutation.
- **Risque UI dense** : surcharge visuelle du détail  
  **Mitigation** : sections claires + hiérarchie typographique + EMI mis en avant.

## Dépendances

- Existence de données persistées SQLite (déjà en place)
- `ResultsList` utilisé par Accueil et Recherche (déjà en place)

## Definition of Done story

- AC 1 à 8 validés
- Tests manuels du plan ci-dessus exécutés
- Aucune régression visible sur capture/recherche/export/import

## Synchronisation BMAD (2026-04-29)

- Implémentation réalisée côté application :
  - route détail `note/[id]`
  - affichage complet des champs
  - actions modifier/supprimer
  - cohérence visuelle Light/Dark
- Des ajustements UX additionnels ont été livrés pendant l'implémentation (navigation détail enrichie, marqueur de note d'origine, favoris).
- Statut mis à `Review` pour refléter un code livré mais encore en attente de revue BMAD formelle (`[CR] Code Review`).

### Review Findings

- [x] [Review][Decision] Champ `grouping` absent du flux détail/capture — décision prise: `grouping` est abandonné produit, remplacé par `isMix` et `isCompilation`; l'AC sera aligné sur ce périmètre.
- [x] [Review][Decision] Changement de schéma (`favorite_notes`) hors portée story — décision prise: extension de scope acceptée officiellement dans V1.7 (fonctionnalité Favoris conservée dans cette story).

- [x] [Review][Patch] Succès d'édition possible sur note inexistante + état formulaire périmé [`src/features/capture/screens/capture-screen.tsx`, `src/data/db/notes-db.ts`]
- [x] [Review][Patch] Perte de contexte recherche après édition (params source/query non propagés) [`src/features/capture/screens/capture-screen.tsx`, `src/features/notes/screens/note-detail-screen.tsx`]
- [x] [Review][Patch] Reset de focus ignoré quand `focusedNoteId=''` après suppression [`src/features/home/screens/home-screen.tsx`, `src/features/search/screens/search-screen.tsx`, `src/features/notes/screens/note-detail-screen.tsx`]
- [x] [Review][Patch] Erreurs DB asynchrones non gérées sur chargement/suppression détail [`src/features/notes/screens/note-detail-screen.tsx`]
- [x] [Review][Patch] Contrastes dark mode régressés (input recherche + texte de détail + metadata date) [`src/features/search/screens/search-screen.tsx`, `src/features/notes/screens/note-detail-screen.tsx`, `src/features/search/components/results-list.tsx`]
- [x] [Review][Patch] Risque de favoris orphelins après clear/reset DB [`src/data/db/notes-db.ts`]
