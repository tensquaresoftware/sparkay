# Story V1.8a - Navigation séquentielle depuis la vue détail

## Statut

done

## Pourquoi cette story maintenant

La consultation des notes détaillées est désormais fonctionnelle, mais le parcours reste coûteux quand l'utilisateur veut enchaîner plusieurs notes (retour liste -> ouverture suivante). Cette story réduit la friction en ajoutant une navigation séquentielle directement depuis la barre de titre du détail.

## User Story

En tant que producteur,  
je veux naviguer vers la note précédente et la note suivante depuis la page détail,  
afin de comparer rapidement plusieurs notes sans casser mon flow créatif.

## Décision UX validée

- Le bouton **Note suivante** reste visible en fin de liste mais devient **inactif**.
- Le bouton **Précédente / Retour** ne devient jamais inactif : au plus tard, il ramène à la liste source avec focus sur la vignette concernée.

## Portée

- Ajouter un bouton droite dans la barre de titre de `Note Details` (navigation note suivante).
- Conserver le bouton gauche existant (retour/contextual back).
- Propager le contexte de navigation depuis la liste source :
  - source (`home` ou `search`)
  - ordre des notes de départ (identifiants)
  - index courant
  - requête (si source search)
- Gérer les états du bouton suivante :
  - actif si une suivante existe
  - inactif visuellement sinon
- Conserver le focus de vignette au retour dans la liste source.

## Hors portée

- Pagination serveur ou virtualisation avancée
- Navigation circulaire (wrap last -> first)
- Changement du moteur de recherche

## Acceptance Criteria (techniques)

1. Depuis `Home` ou `Search`, ouvrir une note détail initialise un contexte de navigation ordonné basé sur la liste affichée.
2. Le bouton gauche dans la barre de titre effectue:
   - retour à la liste source avec focus vignette si l'utilisateur choisit “retour”
   - navigation vers la note précédente si le comportement “précédente” est actif dans ce contexte.
3. Le bouton droite “suivante” ouvre la note suivante selon l’ordre de la liste source.
4. En fin de liste, le bouton “suivante” reste affiché mais visuellement inactif et non cliquable.
5. En `Search`, la requête et la liste filtrée sont conservées pendant toute la navigation séquentielle.
6. Retour depuis détail vers la liste source conserve le focus sur la note courante.
7. Rendu cohérent Light/Dark des boutons (actif vs inactif).
8. Aucun impact sur la création/édition/suppression d’une note.

## Plan d’implémentation (suggestion)

1. Étendre les paramètres de route détail pour porter le contexte de séquence:
   - `source`, `ids`, `currentIndex`, `q`.
2. Adapter les callbacks `onPressNote` dans `Home` et `Search` pour injecter ce contexte.
3. Dans `NoteDetailScreen`, dériver:
   - `hasPrevious`
   - `hasNext`
   - `previousId`
   - `nextId`
4. Ajouter bouton droite dans la barre de titre:
   - actif si `hasNext`
   - inactif sinon (style distinct + `disabled`)
5. Mettre à jour la logique bouton gauche pour “retour liste avec focus”.
6. Vérifier compatibilité avec édition/suppression existantes.

## Test Plan minimum

- Ouvrir une note depuis `Home`, cliquer “suivante” jusqu’à la fin:
  - progression correcte
  - bouton suivante inactif sur la dernière.
- Même scénario depuis `Search` avec requête active:
  - ordre respecté
  - requête conservée.
- Depuis une note intermédiaire, revenir à la liste:
  - focus visible sur la vignette correspondante.
- Vérifier les styles actif/inactif en Light et Dark.
- Vérifier qu’édition/suppression fonctionnent toujours depuis détail.

## Risques et mitigations

- **Risque**: contexte de liste trop volumineux dans les params  
  **Mitigation**: limiter aux IDs nécessaires et rester sur listes courtes (récentes/filtrées).
- **Risque**: divergence entre liste source et données après suppression  
  **Mitigation**: fallback robuste si id manquant (retour liste source).
- **Risque**: confusion UX bouton gauche (retour vs précédente)  
  **Mitigation**: libellé/icône claire + comportement documenté dans story.

## Dépendances

- `ResultsList` cliquable (déjà en place)
- `NoteDetailScreen` avec bouton gauche existant (déjà en place)
- Focus de retour liste (déjà en place)

## Definition of Done story

- AC 1 à 8 validés
- Tests manuels exécutés
- Régression lint/test: OK

## Synchronisation BMAD (2026-04-29)

- Implémentation réalisée et étendue :
  - navigation séquentielle depuis détail (précédente/suivante)
  - ajout navigation rapide première/dernière note
  - bouton dédié de retour direct à la liste source
  - conservation du contexte source (`home/search`, ids, query, origine)
- Marqueur de note d'origine rendu dans la barre artiste des vignettes (icône main), avec retour contextualisé.
- Statut mis à `Review` pour enclencher la suite BMAD recommandée : `[CR] Code Review`.

### Review Findings

- [x] [Review][Decision] Comportement du bouton gauche non aligné avec la règle UX story — décision prise: conserver l'UI actuelle (bouton précédente + bouton retour liste séparé) et considérer la story alignée sur ce résultat produit.
- [x] [Review][Decision] Navigation rapide `première/dernière` ajoutée hors portée initiale — décision prise: conserver officiellement cette extension dans V1.8a.

- [x] [Review][Patch] Retour vers liste doit focaliser la note courante, pas la note d'origine [`src/features/notes/screens/note-detail-screen.tsx`]
- [x] [Review][Patch] Prévoir un fallback explicite vers `home` si retour liste sans source exploitable (`router.back()` insuffisant en deep-link) [`src/features/notes/screens/note-detail-screen.tsx`]
