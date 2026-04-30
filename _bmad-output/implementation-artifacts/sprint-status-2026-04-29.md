# Sprint Status - 2026-04-29

## Contexte

Ce document sert de rattrapage BMAD pour aligner l'avancement réel du code avec le plan de delivery défini dans `epics.md`.

## État global

- Statut général : **Implémentation active**
- Branche: `main` (synced with origin)
- Dette de process BMAD : **oui** (code avancé sans artefacts `SP/CS/VS` formalisés)
- Risque actuel : **modéré** (pilotage et traçabilité, plus que risque technique)

## Avancement comparé au plan V1

### Sprint 1 (fondations + capture)

- V1.1 Navigation principale par onglets: **Fait**
- V1.2 Écran Accueil : **Fait**
- V1.3 Formulaire capture (obligatoires + optionnels): **Fait**
- V1.4 Feedback de sauvegarde: **Fait**

### Sprint 2 (recherche + détail)

- V1.5 Recherche texte + aide opérateurs : **Fait**
- V1.6 Filtres rapides + liste compacte: **Partiel/Fait orienté UX**
- V1.7 Détail note + édition/suppression : **À confirmer**
- V1.8 Préservation du contexte retour détail -> résultats : **À confirmer**

### Sprint 3 (qualité + confort)

- V1.9 Paramètres utilitaires : **Fait/Partiel** (point d'entrée Settings présent)
- V1.10 Exigences transverses offline/accessibilité : **Partiel**

## Fonctions anticipées (hors sequencing initial strict)

Les éléments suivants ont été implémentés plus tôt que le sequencing V1 initial :

- Outils système et maintenance base locale (import/export/clear/reset)
- Validation stricte CSV et déduplication (intra-fichier + base existante)
- Statistiques de base de données en UI
- Normalisation des timecodes
- Autocomplete dynamique sur plusieurs champs capture
- Ajustements UI/UX et dark mode poussés

Conclusion : l'anticipation est **acceptable** et utile produit, mais doit être réabsorbée par un recadrage de sprint.

## Décision de pilotage recommandée

1. Lancer un **Sprint Planning de rattrapage** pour figer :
   - ce qui est vraiment Done,
   - ce qui reste pour clôturer V1 proprement,
   - ce qui passe en backlog post-V1.
2. Traiter la prochaine idée utilisateur via cycle BMAD court :
   - `Create Story` (create),
   - `Create Story` (validate),
   - `Dev Story`.

## Prochain gate BMAD

- Requis maintenant : **[SP] Sprint Planning** (`bmad-sprint-planning`)
- Puis: **[CS] Create Story** -> **[VS] Validate Story** -> **[DS] Dev Story**

## Notes

- Les artefacts de planning (`PRD`, `UX`, `Architecture`, `Epics`, `Readiness`) sont présents et alignés.
- Le recheck readiness précédent indiquait `READY` ; l'enjeu est maintenant la discipline de cycle d'implémentation.

## Addendum de synchronisation (2026-04-29 soirée)

- Story `V1.7` livrée en code et passée en statut `Review` dans `sprint-status.yaml`.
- Story `V1.8a` livrée en code et passée en statut `Review` dans `sprint-status.yaml`.
- Story `V1.8` avancée (contexte retour liste/recherche) et positionnée `in-progress`.
- Synchronisation docs UI effectuée : renommage preview vers `ui-preview.html` et mise à jour des références.
- Écart process assumé : plusieurs ajustements UX ont été intégrés pendant le flux `Dev Story`, puis rattachés a posteriori aux stories V1.7/V1.8a pour préserver la traçabilité.
