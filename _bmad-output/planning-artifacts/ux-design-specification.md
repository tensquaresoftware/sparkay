---
stepsCompleted:
  - 1
  - 2
  - 3
  - 4
  - 5
  - 6
  - 7
  - 8
  - 9
  - 10
  - 11
inputDocuments:
  - "_bmad-output/planning-artifacts/prd.md"
  - "_bmad-output/planning-artifacts/product-brief-Sparkae.md"
  - "docs/inputs/description-rapide.md"
---

# UX Design Specification Sparkae

**Author:** Guillaume
**Date:** 2026-04-22

---

<!-- UX design content will be appended sequentially through collaborative workflow steps -->

## Executive Summary

### Project Vision

Creer une app mobile iOS/Android qui aide les producteurs de musique a capturer rapidement des idées d’ecoute (EMI) et a les retrouver en session en quelques secondes, avec un minimum de friction.  
La valeur centrale est la récupération rapide d’idées utiles, pas la prise de notes brute.

### Target Users

- Utilisateur principal: producteur de musique solo (debutant a expert), souvent en mobilité, qui veut capturer puis reutiliser des idées.
- Contexte d’usage: ecoute nomade (ecouteurs, voiture, maison), puis session studio.
- Comportement cle: besoin d’une saisie rapide et d’une recherche souple.
- Utilisateurs secondaires (plus tard): ingenieurs son, DJs orientes production.

### Key Design Challenges

- Concevoir une saisie riche mais rapide sur écran smartphone en portrait (obligatoires + optionnels sans surcharge).
- Offrir une recherche texte/filtres puissante mais simple (OU implicite, ET explicite, exclusions, insensible casse/accents).
- Maintenir une navigation claire entre capture, recherche, résultats et edition, tout en restant cohérente iOS/Android.
- Garantir une expérience robuste en mode offline (capture/recherche locale sans stress).

### Design Opportunities

- Transformer un flux prise de notes en expérience anti-page-blanche (retour à l’action en moins d’une minute).
- Creer un formulaire intelligent (priorité champs vitaux: artist, album, track, genre, timecode, event).
- Installer des patterns UX rassurants: états explicites, corrections faciles, filtres progressifs.
- Poser une base evolutive propre pour les futures fonctions premium (audio/looping, export, partage).

## Core User Expérience

### Defining Expérience

Le cœur de l’expérience est un cycle en 2 temps:
1. Capturer vite un EMI pendant l’ecoute.
2. Retrouver vite 4-5 idées pertinentes en session de production.

L’action la plus critique a réussir est la récupération rapide et fiable d’idées utiles.

### Platform Strategy

- Plateforme principale: app mobile cross-platform iOS/Android.
- Interaction dominante: tactile + clavier natif + dictee vocale native OS.
- Contexte reel: usage en mobilité puis en studio.
- Contraintes cles: mode offline pour capture/recherche locale, cohérence fonctionnelle iOS/Android.

### Effortless Interactions

- Creation d’une note avec champs obligatoires (dont timecode + event).
- Ajout rapide de tags.
- Lancement d’une recherche texte/filtres en quelques gestes.
- Lecture immediate des résultats et états (aucun résultat, erreur, succes).
- Retour fluide entre liste de résultats et détail de note sans perte de contexte.

### Critical Success Moments

- Moment principal: retrouver en moins d’une minute des idées exploitables pour relancer la session.
- Moment de confiance: capturer hors ligne sans crainte de perte.
- Moment de differenciation: recherche texte souple (OU implicite, ET explicite, exclusion, insensible casse/accents).
- Risque majeur a éviter: recherche confuse ou trop stricte qui casse l’elan creatif.

### Expérience Principles

1. Vitesse d’abord.
2. Clarté immediate.
3. Contexte preserve.
4. Simplicite evolutive.

## Desired Emotional Response

### Primary Emotional Goals

- Sentiment principal: "Je reprends le controle de ma creativite."
- L’utilisateur doit sentir que l’app l’aide concretement a sortir d’un blocage.
- L’expérience doit produire un sentiment de rapidité utile, pas de complexite.

### Emotional Journey Mapping

- Decouverte / première utilisation: curiosite + confiance.
- Pendant capture: fluidite + soulagement.
- Pendant recherche en session: maitrise + efficacite.
- Après récupération réussie: motivation + elan creatif.
- En cas d’echec: frustration minimale avec aides claires pour reformuler.

### Micro-Emotions

- A renforcer: confiance, clarté, soulagement, momentum creatif.
- A reduire: confusion, lenteur percue, doute sur la qualité des notes, perte de temps.
- Signal cle de succes: passage rapide de "je bloque" a "j’ai une piste concrète".

### Design Implications

- Confiance -> confirmations explicites (sauvegarde, offline, erreurs actionnables).
- Vitesse percue -> parcours courts, champs obligatoires prioritaires, recherche tolerante.
- Maitrise -> filtres visibles, contexte conserve, retour sans perte d’état.
- Relance creative -> résultats lisibles et directement exploitables en session.

### Emotional Design Principles

1. Rassurer en permanence.
2. Reduire la charge mentale.
3. Proteger l’elan creatif.
4. Favoriser la progression même en cas d’echec initial.

## UX Pattern Analysis & Inspiration

### Inspiring Products Analysis

#### App 1: Musique (iOS)

- Navigation hierarchique tres claire (Artistes -> Albums -> Titres), facile a memoriser.
- Bouton retour constant et predictable, ce qui rend l’usage intuitif.
- Recherche rapide avec filtres contextuels.
- Progression naturelle du niveau de détail (vue liste -> vue détail).
- Utilisation forte des visuels (jaquettes/photos) pour orienter rapidement l’utilisateur.

#### App 2: Le Bon Coin (iOS)

- Barre de recherche tres visible, accessible immediatement.
- Navigation principale par onglets orientee actions.
- Saisie guidee par étapes, limitant la charge cognitive.
- Logique de progression et recapitulatif avant action finale.
- Filtres clairs et affineurs efficaces.

### Transferable UX Patterns

- Navigation principale simple par onglets (capture, recherche, résultats, paramètres).
- Position constante des actions de retour/navigation.
- Saisie progressive: champs essentiels d’abord, enrichissement ensuite.
- Recherche immediate + filtres progressifs.
- Niveaux de détail progressifs: vue compacte puis détail complet.
- Guidage visuel par pictogrammes parlants associes aux champs principaux (artiste, album, morceau, etc.).

### Anti-Patterns to Avoid

- Interface surchargee (trop de couleurs, elements clignotants, distraction visuelle).
- Formulaires longs sans hierarchie.
- Navigation incohérente selon les écrans.
- Recherche trop rigide et peu explicite.
- États d’erreur ambigus.

### Design Inspiration Strategy

**What to Adopt:**
- Navigation cohérente et predictable inspiree de Musique.
- Saisie guidee et progressive inspiree de Le Bon Coin.
- Recherche/filtres prioritaires dans l’expérience.

**What to Adapt:**
- Adapter la hierarchie de navigation à la logique EMI (capturer, indexer, retrouver).
- Adapter les filtres pour la recherche musicale semantique.
- Construire un système de pictos minimalistes pour accelerer la lecture des champs.
- Integrer un switch simple Light/Dark pour adapter l’usage nomade de jour et les sessions studio de nuit.

**What to Avoid:**
- Effet "arbre de Noel" visuel.
- Multiplication d’elements non essentiels.
- Frictions inutiles dans la capture/recherche.

## Design System Foundation

### 1.1 Design System Choice

Approche choisie: Themeable System (base de composants eprouves + personnalisation via design tokens).

### Rationale for Selection

- Équilibre entre vitesse de developpement, cohérence iOS/Android et identite visuelle.
- Compatibilite avec une direction minimaliste et moderne.
- Possibilite d’integrer des pictos parlants sans refondre tout le système.
- Bonne base pour maintenir l’accessibilité et la cohérence a long terme.

### Implémentation Approach

- Demarrer avec un set de composants standards (inputs, listes, onglets, boutons, états).
- Définir des design tokens (couleurs, espacements, typographies, rayons, ombres).
- Construire les écrans V1 sur composants standards puis etendre seulement pour besoins specifiques EMI.
- Maintenir parité fonctionnelle iOS/Android avec ajustements natifs limites.

### Customization Strategy

- Palette restreinte et sobre (neutres + accents utiles), sans surcharge chromatique.
- Iconographie minimaliste cohérente pour guider la lecture des champs.
- Modes d’apparence:
  - Theme Light pour usage de jour en mobilité.
  - Theme Dark pour sessions studio et usage nocturne.
- Bascule Light/Dark simple et accessible, avec conservation de preference utilisateur.

## 2. Core User Expérience

### 2.1 Defining Expérience

L’interaction qui definit Sparkae est:
"Capturer un EMI en quelques secondes, puis retrouver en session les idées les plus pertinentes en moins d’une minute."

### 2.2 User Mental Model

- L’utilisateur pense en moments musicaux, pas en structure technique.
- Il veut capturer vite sans casser son ecoute.
- Il veut retrouver immediatement des pistes concretes en session.
- Il attend’une logique proche des apps qu’il maitrise déjà: navigation claire, recherche puissante, feedback immediat.

### 2.3 Success Criteria

- L’utilisateur cree une note complète avec les champs vitaux sans hesitation.
- L’utilisateur retrouve 4-5 idées pertinentes avec une recherche souple.
- Les états système sont explicites (sauvegarde, erreur, aucun résultat).
- Le contexte est preserve entre liste/résultat/détail.

### 2.4 Novel UX Patterns

- Base sur patterns etablis: onglets, recherche prioritaire, formulaire guide.
- Difference produit: recherche texte musicale souple (OU implicite, ET explicite, exclusion, insensible casse/accents).
- Guidage visuel par pictos minimalistes avec priorisation EMI.

### 2.5 Expérience Mechanics

**Initiation**
- Entrée directe par onglet Capture ou Recherche.
- CTA principal visible en permanence.

**Interaction**
- Capture: champs obligatoires d’abord, champs optionnels ensuite.
- Recherche: texte + filtres, ajustement progressif, ouverture détail.

**Feedback**
- Confirmation explicite des actions.
- Aides claires en cas d’erreur ou aucun résultat.
- État offline/online visible.

**Completion**
- Capture: note disponible immediatement.
- Recherche: résultats exploitables + navigation retour sans perte de contexte.

## 3. Visual Design Foundation

### 3.1 Principes visuels directeurs

- Minimalisme fonctionnel: chaque element visuel doit servir une action.
- Lisibilite immediate: hierarchie claire des informations essentielles EMI.
- Cohérence inter-écrans: memes patterns, memes placements, memes codes visuels.
- Sobriete moderne: palette restreinte, sans surcharge decorative.

### 3.2 Color System

Objectif: conserver une base neutre et lisible, avec un accent unique pour orienter l’attention.

- Accent principal: `#FF6600` (actions primaires, états de focus, elements cle d’attention).
- Accent secondaire: `#FFE8D6` (fonds de blocs accentués, ex: bloc `Musical Event`, sans surcharge visuelle).
- Neutres Light: fonds clairs, cartes blanches, texte fonce fort contraste.
- Neutres Dark: fonds sombres, surfaces intermediaires, texte clair haute lisibilite.
- Couleurs d’état:
  - Succes: vert sobre et lisible.
  - Avertissement: orange/ambre distinct de l’accent principal.
  - Erreur: rouge franc, reserve aux cas bloquants.
  - Information: bleu discret pour feedback non critique.

Règle UX: la couleur ne doit jamais etre l’unique porteur d’information (icones + texte + état explicite).

### 3.3 Typography

- Style general: sans-serif moderne, tres lisible sur smartphone.
- Priorité à la lecture rapide des champs vitaux (Artist, Album, Title, Genre, Start Time, End Time, Description).
- Echelle type simple:
  - Titres écran: emphase moderee.
  - Sous-titres sections: clarté de structure.
  - Corps texte: lecture confortable.
  - Meta/labels: discrets mais lisibles.

### 3.4 Spacing, Density, Rhythm

- Grille d’espacement consistente (rythme regulier entre sections, champs et actions).
- Densite maitrisee: assez compacte pour aller vite, sans sacrifier la comprehension.
- Cibles tactiles confortables (utilisation mobile en mouvement et en studio).
- Separation nette entre obligatoires et optionnels pour reduire la charge mentale.

### 3.5 Iconography

- Pictogrammes minimalistes et parlants pour accelerer le reperage visuel.
- Même style graphique sur tout le produit (traits, poids, coins, taille).
- Usage prioritaire:
  - Artiste, Album, Morceau, Genre, Timecode, Tags, Recherche, Filtres.
- Les pictos completent les labels (ils ne remplacent pas entierement le texte).

### 3.6 Theme Strategy (Light / Dark)

- Theme Light: usage de jour, environnement lumineux, mobilité.
- Theme Dark: usage studio/nocturne, réduction de fatigue visuelle.
- Bascule simple dans les paramètres avec memorisation de preference utilisateur.
- Parité fonctionnelle stricte entre thèmes (même info, même actions, même priorites).

### 3.7 Accessibility Baseline

- Contraste conforme pour textes et composants interactifs.
- Taille de texte adaptable (respect des reglages système).
- États focus/actif visibles pour navigation tactile et clavier externe.
- Messages d’erreur actionnables, sans jargon, avec solution immediate.

### 3.8 Visual Guardrails

- Éviter l’effet "arbre de Noel" (trop de couleurs, trop de signaux concurrents).
- Éviter les animations distrayantes qui cassent l’elan creatif.
- Éviter les écrans lourds en labels et longues listes sans priorisation.
- Garder un parcours "capture -> retrouver -> agir" visuellement evident.

## 4. Design Directions (draft)

### Direction A - "Capture Eclair"

Positionnement: priorité absolue à la saisie ultra-rapide EMI.

- Écran d’accueil centre sur un bouton principal "Nouvel EMI".
- Formulaire en 2 niveaux: obligatoires visibles immediatement, optionnels replis.
- Suggestion intelligente minimale (tags recents, artiste/albums recents).
- Retour direct vers une liste courte "Dernieres captures".

Points forts:
- Tres peu de friction en mobilité.
- Apprentissage quasi instantane.

Risques:
- Decouverte de la recherche avancee un peu retardee.

### Direction B - "Recherche d’Abord"

Positionnement: priorité à la récupération d’idées en session studio.

- Écran d’accueil centre sur barre de recherche + filtres rapides.
- Capture accessible via CTA secondaire persistant.
- Résultats optimisés pour comparaison rapide (cartes compactes).
- Mise en avant des requetes recentes et combinaisons de filtres memorisees.

Points forts:
- Valeur immediate pour debloquer une session.
- Excellente continuite avec le besoin "retrouver vite".

Risques:
- Impression de complexite potentielle à la première utilisation.

### Direction C - "Hub Équilibre"

Positionnement: équilibre capture + recherche avec navigation tres lisible.

- Onglets fixes: Capture, Rechercher, Résultats, Paramètres.
- Accueil court avec 2 actions principales de même niveau:
  - "Capturer un EMI"
  - "Retrouver une idée"
- Progression guidee: action -> feedback -> retour contexte.
- UI tres stable entre Light et Dark avec memes reperes.

Points forts:
- Facile a comprendre pour profils varies.
- Base solide pour faire evoluer l’app sans rupture UX.

Risques:
- Moins spécialisé qu’une direction tres orientee capture ou recherche.

### Recommandation V1

Direction recommandée: **C - Hub Équilibre**.

Raison: elle respecte ton besoin de simplicité, garde une logique "implacable" de navigation, et permet de couvrir correctement les 2 moments critiques (capturer vite, retrouver vite) sans surcharger l’interface.

### Décision finale

Direction choisie et validée: **C - Hub Équilibre (V1)**.

Implication produit:
- La capture et la recherche sont 2 portes d’entrée de même importance.
- La navigation par onglets devient la colonne vertébrale de l’expérience.
- Chaque écran doit permettre un retour rapide au contexte précédent.

## 5. Information Architecture & Screen Blueprint

### 5.1 Navigation globale (bottom tabs)

Onglets V1 retenus:
1. `Accueil`
2. `Capture`
3. `Recherche`
4. `Paramètres`

Notes UX:
- `Accueil` sert de hub simple (2 CTA principaux).
- `Capture` est optimisé pour l’action immédiate.
- `Recherche` concentre la récupération d’idées (texte + filtres + résultats).
- `Paramètres` centralise préférences (thème, aide recherche, etc.).

### 5.2 Arborescence écrans (niveau produit)

- Accueil
  - CTA: Capturer un EMI
  - CTA: Retrouver une idée
  - Bloc: dernières notes (aperçu court)
- Capture
  - Formulaire EMI (obligatoires en premier)
  - Section optionnels repliable
  - Confirmation de sauvegarde
- Recherche
  - Barre de recherche principale
  - Filtres rapides (tags, genre, artiste, période)
  - Liste résultats
- Détail note
  - Vue complète de la note
  - Actions: modifier, supprimer, partager (future)
  - Retour vers résultats sans perte de contexte
- Paramètres
  - Thème Light/Dark
  - Aide recherche (rappel syntaxe + et -)
  - Préférences générales

### 5.3 Règles de navigation

- Bouton retour toujours au même endroit (haut gauche) sur les vues empilées.
- Le changement d’onglet ne doit pas casser l’état utile en cours.
- Retour depuis détail note -> revient à la liste précédente avec même scroll et filtres.
- Les actions destructives (supprimer) demandent confirmation claire.

### 5.4 Priorité contenu par écran

- Accueil: priorité action (2 CTA), pas de surcharge informationnelle.
- Capture: priorité champs vitaux (Artist, Album, Track, Genre, Timecode, Event).
- Recherche: priorité requête + filtres + lisibilité résultats.
- Détail: priorité exploitabilité immédiate de l’idée en session.

### 5.5 États UX obligatoires

- État vide (aucune note): guider vers première capture.
- État aucun résultat: proposer reformulation + suggestion de filtres.
- État erreur: message simple + action concrète.
- État hors ligne: visible mais non bloquant pour capture/recherche locale.

## 6. Wireflow textuel V1 (écran par écran)

### 6.1 Parcours A - Capture rapide EMI

1. `Accueil`
- Action: tap sur `Capturer un EMI`.
- Résultat: ouverture écran `Capture` avec focus sur premier champ.

2. `Capture` (formulaire)
- Bloc 1 (obligatoires): Artist, Album, Track, Genre, Timecode, Event.
- Bloc 2 (optionnels, ordre): Track Number, Duration, Tempo (BPM), Label, Year, Grouping (Compilation/Mix), Comments.
- Action primaire: `Enregistrer`.
- Action secondaire: `Annuler` (retour Accueil avec confirmation si champs modifiés).

3. `Feedback sauvegarde`
- Toast/message: "Note enregistrée".
- CTAs:
  - `Voir la note`
  - `Nouvelle capture`
  - `Retour accueil`

### 6.2 Parcours B - Retrouver une idée en session

1. `Accueil`
- Action: tap sur `Retrouver une idee`.
- Résultat: ouverture écran `Recherche`.

2. `Recherche`
- Barre de recherche visible en haut.
- Aides courtes disponibles: syntaxe `mot1 mot2`, `+mot`, `-mot`.
- Filtres rapides: genre, tags, artiste, periode.
- Action: lancer recherche (instantanee ou bouton selon perf).

3. `Resultats`
- Liste compacte de notes pertinentes (tri par pertinence / recence).
- Chaque ligne: infos vitales + tags + indice de contexte.
- Action: tap sur un résultat.

4. `Detail note`
- Contenu complet EMI.
- Actions:
  - `Modifier`
  - `Supprimer`
  - `Retour resultats`
- Règle: retour conserve filtres, requete et position de scroll.

### 6.3 Parcours C - Modification d’une note existante

1. Entrée depuis `Detail note` -> `Modifier`.
2. Formulaire pre-rempli, même structure que capture.
3. Action `Enregistrer modifications`.
4. Feedback explicite + retour détail mis a jour.

### 6.4 Parcours D - Premier lancement (état vide)

1. `Accueil` sans donnée:
- Message simple orient action: "Capture ta première idée musicale."
- CTA principal: `Capturer un EMI`.
- CTA secondaire: `Voir exemple` (optionnel V1, non bloquant).

2. `Recherche` sans donnée:
- Message: "Aucune note pour le moment."
- Raccourci direct vers `Capture`.

### 6.5 Parcours E - Cas d’erreur / aucun résultat

`Aucun resultat`
- Message: "Aucun résultat pour cette recherche."
- Aides:
  - supprimer un filtre,
  - essayer un terme plus large,
  - retirer un `+` ou un `-` trop restrictif.

`Erreur technique`
- Message court, sans jargon.
- Action principale: `Reessayer`.
- Action secondaire: `Retour`.
- Si hors ligne: afficher statut et confirmer disponibilite du mode local.

### 6.6 Contrats UX transverses (obligatoires)

- Toujours une action principale visible par écran.
- Toujours un chemin de retour clair et stable.
- Toujours un feedback après action critique (save, delete, edit).
- Aucun écran ne doit bloquer plus d’un choix important à la fois.
- Le parcours complet "Accueil -> Capture -> Save" doit rester faisable en moins d’1 minute.

## 7. Backlog UX-ready (V1)

Format ticket:
- `ID`
- `Objet`
- `Description`
- `Critere d’acceptation UX`
- `Priorite`

### 7.1 Tickets structure application

`UX-001`  
Objet: Navigation par onglets V1  
Description: Mettre en place les 4 onglets `Accueil`, `Capture`, `Recherche`, `Parametres` avec comportement stable iOS/Android.  
Critere d’acceptation UX: onglets visibles en permanence, changement d’onglet sans perte d’état critique.  
Priorité: Haute

`UX-002`  
Objet: Header et retour cohérent  
Description: Standardiser le placement du titre d’écran et du bouton retour (haut gauche) sur toutes les vues empilees.  
Critere d’acceptation UX: même positionnement sur tous les écrans concernes, comportement de retour predictable.  
Priorité: Haute

### 7.2 Tickets écran Accueil

`UX-010`  
Objet: Écran Accueil hub équilibre  
Description: Creer l’accueil avec 2 CTA principaux de même niveau: `Capturer un EMI` et `Retrouver une idee`.  
Critere d’acceptation UX: les 2 actions sont visibles sans scroll sur smartphone standard.  
Priorité: Haute

`UX-011`  
Objet: Bloc dernieres notes (apercu)  
Description: Ajouter un bloc de recence (3 a 5 notes) pour reprise rapide de contexte.  
Critere d’acceptation UX: chaque item est lisible et ouvre le détail note en 1 tap.  
Priorité: Moyenne

`UX-012`  
Objet: État vide accueil  
Description: Afficher un message simple + CTA principal capture quand aucune note n’existe.  
Critere d’acceptation UX: message sans jargon, action recommandee evidente.  
Priorité: Haute

### 7.3 Tickets écran Capture

`UX-020`  
Objet: Formulaire EMI champs obligatoires  
Description: Implémenter les champs vitaux en tete: Artist, Album, Track, Genre, Timecode, Event.  
Critere d’acceptation UX: ordre stable, labels clairs + pictos, validation explicite.  
Priorité: Haute

`UX-021`  
Objet: Section champs optionnels repliable  
Description: Integrer la section optionnelle repliee par défaut avec ouverture simple.  
Critere d’acceptation UX: repli/depli en 1 action, aucune confusion sur obligatoire vs optionnel.  
Priorité: Haute

`UX-022`  
Objet: Feedback sauvegarde  
Description: Afficher confirmation après enregistrement avec 3 suites possibles (`Voir la note`, `Nouvelle capture`, `Retour accueil`).  
Critere d’acceptation UX: feedback immediat, sans ambigüite.  
Priorité: Haute

`UX-023`  
Objet: Protection sortie formulaire  
Description: Ajouter confirmation avant quitter si champs modifiés non sauvegardes.  
Critere d’acceptation UX: aucune perte silencieuse de saisie.  
Priorité: Haute

### 7.4 Tickets écran Recherche / Résultats

`UX-030`  
Objet: Barre de recherche prioritaire  
Description: Rendre la barre de recherche visible en haut avec placeholder explicite.  
Critere d’acceptation UX: entrée de requete possible immediatement à l’ouverture.  
Priorité: Haute

`UX-031`  
Objet: Aide syntaxe recherche integree  
Description: Afficher une aide compacte pour OU implicite, `+` (ET), `-` (exclusion).  
Critere d’acceptation UX: aide comprensible en moins de 10 secondes.  
Priorité: Haute

`UX-032`  
Objet: Filtres rapides  
Description: Ajouter filtres rapides (genre, tags, artiste, periode) avec état visible.  
Critere d’acceptation UX: filtres activables/desactivables en 1 tap, état selectionne evident.  
Priorité: Haute

`UX-033`  
Objet: Liste de résultats compacte  
Description: Cartes compactes (Accueil + Recherche) : bandeau double hauteur (artiste en gras, titre en normal, ellipsis), extrait de description sur 3 lignes à hauteur fixe, date créée/modifiée en pied ; album et genre uniquement en détail. Réf. maquette `ui-preview.html#compact-note-cards-v2` et story V1.48.  
Critere d’acceptation UX: lecture d’un résultat en moins de 2 secondes.  
Priorité: Haute

`UX-034`  
Objet: État aucun résultat  
Description: Afficher un état dédié avec suggestions actionnables de reformulation.  
Critere d’acceptation UX: au moins 3 pistes de correction proposees.  
Priorité: Haute

### 7.5 Tickets écran Détail note

`UX-040`  
Objet: Détail note complet  
Description: Afficher toutes les données EMI dans une vue lisible, structuree par sections.  
Critere d’acceptation UX: champs obligatoires identifiés en un coup d’oeil.  
Priorité: Haute

`UX-041`  
Objet: Actions note (modifier/supprimer)  
Description: Positionner les actions principales de gestion de note avec hierarchie visuelle claire.  
Critere d’acceptation UX: action destructive visuellement distincte + confirmation.  
Priorité: Haute

`UX-042`  
Objet: Retour contexte recherche preserve  
Description: Depuis détail, revenir vers résultats avec requete/filtres/scroll conserves.  
Critere d’acceptation UX: aucun reset de contexte sur retour.  
Priorité: Haute

### 7.6 Tickets écran Paramètres

`UX-050`  
Objet: Switch theme Light/Dark  
Description: Integrer la bascule theme avec memorisation preference utilisateur.  
Critere d’acceptation UX: changement immediat, persistance entre sessions.  
Priorité: Moyenne

`UX-051`  
Objet: Aide recherche (rappel)  
Description: Ajouter un panneau court rappelant les operateurs de recherche.  
Critere d’acceptation UX: exemples simples, sans vocabulaire technique inutile.  
Priorité: Moyenne

### 7.7 Tickets transverses qualité UX

`UX-060`  
Objet: États offline/online visibles  
Description: Signaler l’état reseau sans bloquer la capture/recherche locale.  
Critere d’acceptation UX: statut visible et comprehensible sur écrans critiques.  
Priorité: Haute

`UX-061`  
Objet: Accessibilité de base  
Description: Vérifier contraste, tailles de texte, cibles tactiles, messages d’erreur clairs.  
Critere d’acceptation UX: conformite aux règles de lisibilite definies en section visuelle.  
Priorité: Haute

`UX-062`  
Objet: Cohérence iconographique  
Description: Appliquer un set de pictos minimalistes cohérent sur capture/recherche/détail.  
Critere d’acceptation UX: même style visuel et sens stable des pictos sur tous les écrans.  
Priorité: Moyenne

### 7.8 Ordre recommande de livraison (Sprint V1)

1. Fondation navigation: `UX-001`, `UX-002`
2. Parcours capture complet: `UX-020`, `UX-021`, `UX-022`, `UX-023`
3. Parcours recherche complet: `UX-030`, `UX-031`, `UX-032`, `UX-033`, `UX-034`, `UX-042`
4. Écrans support: `UX-010`, `UX-012`, `UX-040`, `UX-041`
5. Qualité transverse: `UX-060`, `UX-061`
6. Finitions: `UX-011`, `UX-050`, `UX-051`, `UX-062`
