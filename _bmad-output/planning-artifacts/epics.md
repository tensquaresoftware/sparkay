---
stepsCompleted:
  - "step-01-validate-prerequisites"
  - "step-02-design-epics"
inputDocuments:
  - "_bmad-output/planning-artifacts/prd.md"
---

# Sparkay - Epic Breakdown

## Overview

This document provides the complète epic and story breakdown for Sparkay, decomposing the requirements from the PRD into implementable stories.

**Définition:** EMI = Evenement Musical d'Intérêt.

## Requirements Inventory

### Functional Requirements

FR1: Producteur peut créer une note d’inspiration musicale.  
FR2: Producteur peut modifier une note existante.  
FR3: Producteur peut supprimer une note.  
FR4: Producteur peut renseigner les champs obligatoires d’une note (artist, album, track, genre, timecode, event).  
FR5: Producteur peut renseigner des champs optionnels (track number, duration, tempo, label, year, grouping, comments).  
FR6: Producteur peut saisir une `description` détaillée (EMI) distincte de `commentaires`.  
FR7: Producteur peut associer un timecode obligatoire et, si besoin, des timecodes additionnels à une note.  
FR8: Producteur peut associer des tags musicaux à une note.  
FR9: Producteur peut rechercher des notes par texte libre.  
FR10: Producteur peut filtrer les notes par tags.  
FR11: Producteur peut filtrer les notes par métadonnées.  
FR12: Producteur peut combiner plusieurs critères de recherche.  
FR13: Producteur peut élargir ou réduire progressivement ses filtres.  
FR14: Producteur peut consulter une liste de résultats correspondant à ses critères.  
FR15: Producteur peut ouvrir une note depuis les résultats pour l’exploiter en session.  
FR16: Producteur peut ajouter, retirer et ajuster des tags sur une note.  
FR17: Producteur peut corriger les métadonnées d’une note après création.  
FR18: Système peut garantir la présence des champs obligatoires lors de l’enregistrement.  
FR19: Admin/Ops peut maintenir la taxonomie de tags (ajout, fusion, clarification).  
FR20: Admin/Ops peut appliquer des changements de taxonomie sans rendre les notes inutilisables.  
FR21: Producteur peut utiliser les mêmes capacités cœur sur iOS et Android.  
FR22: Producteur peut saisir une note via clavier natif.  
FR23: Producteur peut utiliser la dictée vocale native de l’OS dans les champs texte.  
FR24: Système peut fonctionner hors ligne pour la capture et la recherche locale.  
FR25: Système peut conserver les notes localement sur l’appareil.  
FR26: Support peut guider un utilisateur pour diagnostiquer un échec de récupération d’idées.  
FR27: Support peut s’appuyer sur les données de note/recherche pour orienter les corrections utilisateur.  
FR28: Produit peut mesurer l’usage des capacités clés (capture, recherche, réutilisation).  
FR29: Produit peut mesurer le temps de récupération d’une idée pertinente.  
FR30: Produit peut mesurer la réutilisation des notes en session.  
FR31: Producteur peut exporter ses notes dans des formats tabulaires.  
FR32: Producteur peut partager une note, un sous-ensemble filtré, ou une collection complète.  
FR33: Producteur peut accéder à des fonctions avancées d’écoute d’extrait et de boucle.  
FR34: Producteur peut utiliser une capture vocale avancée en phrase unique avec pré-remplissage structuré.

### NonFunctional Requirements

NFR1: Les actions de recherche (filtre/texte) renvoient un résultat exploitable en moins de 2 secondes dans des conditions normales d’usage mobile.  
NFR2: L’ouverture d’une note depuis la liste de résultats se fait en moins de 1 seconde en local.  
NFR3: La création et l’enregistrement d’une note locale sont confirmés en moins de 2 secondes.  
NFR4: L’application reste utilisable hors ligne pour capture et recherche sans blocage réseau.  
NFR5: Les données de notes stockées sur l’appareil sont protégées par les mécanismes de sécurité natifs du système d’exploitation.  
NFR6: Si synchronisation cloud activée plus tard, les données sont chiffrées en transit et au repos.  
NFR7: L’utilisateur peut supprimer ses données locales depuis l’application.  
NFR8: Les accès aux données utilisateur suivent le principe du moindre privilège (aucune permission non nécessaire au scope V1).  
NFR9: Le modèle de données supporte une croissance progressive du volume de notes sans perte de fonctionnalité.  
NFR10: Les performances de recherche restent stables avec une augmentation significative du volume (objectif de dégradation limitée).  
NFR11: L’architecture V1 prépare l’ajout futur de synchronisation cloud sans refonte complète des données existantes.  
NFR12: L’interface respecte les standards d’accessibilité mobile de base (taille lisible, contrastes suffisants, navigation claire).  
NFR13: Les éléments interactifs principaux (capture, recherche, filtres, ouverture note) restent utilisables avec les fonctions d’accessibilité natives.  
NFR14: Les retours d’état importants (sauvegarde, erreur, aucun résultat) sont explicitement communiqués à l’utilisateur.  
NFR15: La V1 ne dépend d’aucune API audio tierce critique pour ses fonctions cœur.  
NFR16: Les intégrations futures (sync, export, audio avancé) sont découplées du cœur capture/recherche pour limiter l’impact en cas d’échec d’intégration.  
NFR17: Les exports futurs doivent préserver les champs structurés principaux (obligatoires, optionnels, tags, timecode).

### Additional Requirements

- Application mobile cross-platform iOS/Android.
- Approche local-first en V1 avec synchronisation différée en post-MVP.
- Notifications push explicitement hors V1.
- Distinction fonctionnelle forte entre `description` et `commentaires`.
- Conformité app store iOS/Android à respecter dès V1.
- Fonctionnalités avancées audio/partage/export à planifier en phases post-MVP.

### UX Design Requirements

UX-DR1: L’écran de création/édition de note en mode portrait présente les champs principaux de saisie dans un flux vertical clair, optimisé smartphone.  
UX-DR2: Les composants de saisie incluent champs texte, sélecteurs/listes déroulantes et mécanismes de sélection de tags adaptés au tactile.  
UX-DR3: Le parcours de saisie met en avant la rapidité d’entrée des champs obligatoires avant les champs optionnels.  
UX-DR4: La navigation principale propose des onglets ou menus permettant d’accéder aux vues essentielles (capture, recherche, résultats, paramètres).  
UX-DR5: Les états d’interface doivent expliciter sauvegarde réussie, erreur de saisie et aucun résultat de recherche.  
UX-DR6: Les interactions restent cohérentes avec les conventions iOS/Android pour limiter l’apprentissage.

### FR Coverage Map

FR1: Epic 1 - Creation de note d’inspiration  
FR2: Epic 1 - Modification de note  
FR3: Epic 1 - Suppression de note  
FR4: Epic 1 - Saisie champs obligatoires  
FR5: Epic 1 - Saisie champs optionnels  
FR6: Epic 1 - Champ description distinct  
FR7: Epic 1 - Timecodes  
FR8: Epic 1 - Tags musicaux  
FR9: Epic 2 - Recherche texte libre  
FR10: Epic 2 - Filtrage par tags  
FR11: Epic 2 - Filtrage par metadonnees  
FR12: Epic 2 - Recherche multicriteres  
FR13: Epic 2 - Elargissement/réduction de filtres  
FR14: Epic 2 - Consultation de résultats  
FR15: Epic 2 - Ouverture de note depuis résultats  
FR16: Epic 1 - Ajustement de tags  
FR17: Epic 1 - Correction metadonnees  
FR18: Epic 1 - Validation champs obligatoires  
FR19: Epic 3 - Maintenance taxonomie  
FR20: Epic 3 - Evolution taxonomie sans rupture  
FR21: Epic 2 - Parité cœur iOS/Android  
FR22: Epic 1 - Saisie clavier natif  
FR23: Epic 1 - Dictee vocale native OS  
FR24: Epic 1 / Epic 2 - Fonctionnement hors ligne capture/recherche  
FR25: Epic 1 / Epic 2 - Stockage local appareil  
FR26: Epic 3 - Support diagnostic récupération  
FR27: Epic 3 - Support correction guidee  
FR28: Epic 3 - Mesure usage capture/recherche/reutilisation  
FR29: Epic 3 - Mesure temps de récupération  
FR30: Epic 3 - Mesure reutilisation notes  
FR31: Epic 4 - Export tabulaire post-MVP  
FR32: Epic 4 - Partage post-MVP  
FR33: Epic 4 - Audio avance (extrait/boucle) post-MVP  
FR34: Epic 4 - Capture vocale avancee post-MVP

## Epic List

### Epic 1: Capture rapide de notes d’inspiration
Permettre au producteur de creer, editer et organiser rapidement ses notes d’inspiration depuis mobile, en contexte reel d’ecoute.  
**FRs covered:** FR1, FR2, FR3, FR4, FR5, FR6, FR7, FR8, FR16, FR17, FR18, FR22, FR23, FR24, FR25

### Epic 2: Recherche et récupération d’idées en session
Permettre au producteur de retrouver rapidement des idées pertinentes via recherche texte + filtres + tags, puis de les exploiter en session.  
**FRs covered:** FR9, FR10, FR11, FR12, FR13, FR14, FR15, FR21, FR24, FR25

### Epic 3: Qualité des données et pilotage d’usage
Assurer la cohérence de la taxonomie, la supportabilite produit, et la mesure des indicateurs cles d’adoption/récupération.  
**FRs covered:** FR19, FR20, FR26, FR27, FR28, FR29, FR30

### Epic 4: Capacites post-MVP (preparation roadmap)
Preparer et cadrer les fonctionnalités d’extension produit (export, partage, audio avance, capture vocale intelligente).  
**FRs covered:** FR31, FR32, FR33, FR34

## Epic 1: Capture rapide de notes d’inspiration

Permettre au producteur de creer, editer et organiser rapidement ses notes d’inspiration depuis mobile, en contexte reel d’ecoute.

### Story 1.1: Creer une note d’inspiration avec les champs obligatoires

As a producteur,
I want creer une note avec artist, album, track, genre, timecode et event,
So that je peux capturer une idée immediatement de facon exploitable.

**Acceptance Criteria:**

**Given** l’utilisateur est sur l’écran de creation de note
**When** il saisit les champs obligatoires et valide
**Then** la note est enregistrée localement avec succes
**And** un message de confirmation explicite est affiche

**Given** l’utilisateur tente de valider sans un champ obligatoire
**When** il soumet le formulaire
**Then** l’enregistrement est refuse
**And** les champs manquants sont clairement indiques

### Story 1.2: Enrichir une note avec champs optionnels et commentaires

As a producteur,
I want completer une note avec metadonnees optionnelles et commentaires,
So that je conserve un contexte musical riche pour la suite.

**Acceptance Criteria:**

**Given** une note en creation ou edition
**When** l’utilisateur renseigne les champs optionnels (track number, duration, tempo, label, year, grouping, comments)
**Then** les valeurs sont sauvegardees avec la note
**And** la `description` EMI reste un champ distinct de `commentaires`

**Given** l’utilisateur laisse des champs optionnels vides
**When** il enregistré la note
**Then** l’enregistrement reste valide
**And** aucun blocage n’est introduit

### Story 1.3: Associer et ajuster tags et timecodes additionnels

As a producteur,
I want ajouter/ajuster des tags et des timecodes additionnels,
So that je peux retrouver precisement l’idée plus tard.

**Acceptance Criteria:**

**Given** une note existante avec timecode obligatoire
**When** l’utilisateur ajouté un timecode additionnel
**Then** le timecode additionnel est associe à la note et conserve

**Given** une note existante
**When** l’utilisateur ajouté, retire ou modifié des tags
**Then** les tags sont mis a jour sans perte de données
**And** la note reste exploitable immediatement

### Story 1.4: Modifier et supprimer une note existante

As a producteur,
I want editer ou supprimer une note,
So that je garde ma base d’idées propre et utile.

**Acceptance Criteria:**

**Given** une note existante
**When** l’utilisateur modifié ses champs puis enregistré
**Then** les changements remplacent l’ancienne version de la note
**And** la note reste disponible localement

**Given** une note existante
**When** l’utilisateur confirme la suppression
**Then** la note est retiree du stockage local
**And** elle n’apparait plus dans les listes de notes

### Story 1.5: Saisie mobile rapide (clavier + dictee native) en mode offline

As a producteur,
I want saisir rapidement une note au clavier ou via dictee native, même hors ligne,
So that je peux capturer une idée partout sans dependre du reseau.

**Acceptance Criteria:**

**Given** l’utilisateur se trouve sur smartphone iOS ou Android
**When** il saisit une note avec clavier natif
**Then** le flux de creation fonctionne sans dependance reseau

**Given** l’utilisateur active la dictee vocale native OS dans un champ texte
**When** il dicte du contenu
**Then** le texte est insere dans le champ cible
**And** la note peut etre enregistrée localement

**Given** l’appareil est hors ligne
**When** l’utilisateur cree ou edite une note
**Then** les données sont conservees localement sans erreur bloquante

## Epic 2: Recherche et récupération d’idées en session

Permettre au producteur de retrouver rapidement des idées pertinentes via recherche texte + filtres + tags, puis de les exploiter en session.

### Story 2.1: Lister les notes et lancer une recherche texte souple

As a producteur,
I want faire des recherches texte rapides et flexibles,
So that je retrouve des idées pertinentes sans perdre de temps en syntaxe complexe.

**Acceptance Criteria:**

**Given** des notes existent en local
**When** l’utilisateur ouvre la vue de recherche
**Then** une liste de notes est affichee
**And** l’utilisateur peut lancer une recherche texte libre

**Given** une requete multi-termes sans operateur explicite
**When** l’utilisateur lance la recherche (ex: arpege basse)
**Then** le système applique un OU logique implicite entre les termes

**Given** une requete avec operateurs ET explicites (+)
**When** l’utilisateur lance la recherche (ex: arpege+basse ou +arpege +basse)
**Then** seuls les résultats contenant tous les termes requis sont retournes

**Given** une requete contenant un terme exclu (-)
**When** l’utilisateur lance la recherche (ex: sample snare -acoustique)
**Then** les résultats contenant le terme exclu sont retires

**Given** une requete en minuscules/majuscules variees
**When** la recherche est executee
**Then** la recherche est insensible à la casse

**Given** une requete sans accents/caracteres speciaux
**When** la recherche est executee
**Then** les résultats accentues equivalents sont retrouves

### Story 2.2: Filtrer les résultats par tags et metadonnees

As a producteur,
I want filtrer mes notes par tags et metadonnees,
So that je cible des idées tres pertinentes pour ma session.

**Acceptance Criteria:**

**Given** une liste de notes affichee
**When** l’utilisateur applique des filtres tags ou metadonnees
**Then** les résultats sont mis a jour selon les filtres actifs
**And** les filtres actifs sont visibles

**Given** plusieurs filtres appliques
**When** l’utilisateur retire un filtre
**Then** la liste est recalculee correctement
**And** l’utilisateur peut elargir sa recherche progressivement

### Story 2.3: Combiner plusieurs critères de recherche

As a producteur,
I want combiner texte + tags + metadonnees,
So that je retrouve les 4-5 idées les plus utiles en un minimum de temps.

**Acceptance Criteria:**

**Given** des critères multiples sont definis
**When** la recherche combinee est executee
**Then** les résultats respectent l’ensemble des critères
**And** la recherche reste utilisable en mode hors ligne

**Given** une combinaison trop restrictive
**When** aucun résultat n’est trouve
**Then** l’application affiche un message explicite
**And** l’utilisateur peut ajuster ses filtres sans perdre le contexte

### Story 2.4: Ouvrir une note de résultat et exploiter son contenu

As a producteur,
I want ouvrir une note depuis les résultats,
So that je puisse l’utiliser immediatement pour relancer ma creation.

**Acceptance Criteria:**

**Given** une liste de résultats
**When** l’utilisateur selectionne une note
**Then** le détail complet de la note s’affiche (champs, event, timecode, tags)
**And** les informations sont lisibles sans ambiguïté

**Given** la note ouverte
**When** l’utilisateur revient à la liste
**Then** le contexte de recherche reste preserve

### Story 2.5: Garantir parité iOS/Android sur le flux de récupération

As a producteur,
I want le même flux de récupération d’idées sur iOS et Android,
So that mon usage reste cohérent quel que soit mon appareil.

**Acceptance Criteria:**

**Given** l’application sur iOS ou Android
**When** l’utilisateur exécute les actions cœur de recherche/récupération
**Then** les capacites fonctionnelles sont equivalentes
**And** le comportement general reste cohérent entre plateformes

**Given** un appareil hors ligne
**When** l’utilisateur recherche et ouvre des notes locales
**Then** le flux reste opérationnel sur les deux plateformes

## Epic 3: Qualité des données et pilotage d’usage

Assurer la cohérence de la taxonomie, la supportabilite produit, et la mesure des indicateurs cles d’adoption/récupération.

### Story 3.1: Maintenir la taxonomie de tags sans casser l’existant

As a admin/ops,
I want faire evoluer la taxonomie (ajout, fusion, clarification),
So that la recherche reste pertinente dans le temps.

**Acceptance Criteria:**

**Given** une taxonomie existante
**When** l’admin ajouté ou renomme un tag
**Then** les nouvelles règles sont prises en compte
**And** les notes existantes restent exploitables

**Given** des tags doublons
**When** l’admin lance une fusion
**Then** les notes liees sont remappees correctement
**And** aucune note ne perd son information de classification

### Story 3.2: Corriger la qualité des notes et tags cote utilisateur

As a producteur,
I want corriger facilement tags et metadonnees,
So that mes futures recherches soient plus efficaces.

**Acceptance Criteria:**

**Given** une note existante
**When** le producteur corrige un tag ou une metadonnee
**Then** la note est mise a jour sans perte de données
**And** la recherche reflete immediatement les corrections

**Given** plusieurs notes a corriger
**When** l’utilisateur effectue des corrections successives
**Then** les modifications restent cohérentes
**And** l’app conserve stabilité et lisibilite

### Story 3.3: Outiller le support pour diagnostiquer les echecs de récupération

As a support,
I want disposer d’un cadre de diagnostic simple,
So that je peux aider un utilisateur a retrouver ses idées rapidement.

**Acceptance Criteria:**

**Given** un utilisateur en echec de recherche
**When** le support suit une procedure de diagnostic
**Then** il peut identifiér les causes probables (filtres trop stricts, tags incohérents, saisie incomplete)

**Given** un diagnostic réalisé
**When** le support propose des corrections
**Then** l’utilisateur peut appliquer des actions concretes
**And** vérifier rapidement une amelioration des résultats

### Story 3.4: Mesurer les usages cles de capture, recherche et reutilisation

As a product/product-owner,
I want mesurer les indicateurs d’usage principaux,
So that je peux piloter les ameliorations produit sur des données fiables.

**Acceptance Criteria:**

**Given** l’app en usage
**When** les evenements cles sont instrumentes
**Then** les metriques FR28/FR29/FR30 sont calculables (usage, temps de récupération, reutilisation)

**Given** des données collectees
**When** elles sont consultees en synthese
**Then** elles permettent d’identifiér des points de friction concrets
**And** d’orienter les priorites d’amelioration

### Story 3.5: Controler la cohérence du flux de support et pilotage entre iOS/Android

As a product owner,
I want des règles de suivi homogenes entre plateformes,
So that les analyses et decisions produit ne soient pas biaisees.

**Acceptance Criteria:**

**Given** des usages iOS et Android
**When** les evenements de mesure et diagnostics sont compares
**Then** les definitions de metriques et statuts sont cohérentes entre plateformes
**And** les rapports restent comparables

## Epic 4: Capacites post-MVP (preparation roadmap)

Preparer et cadrer les fonctionnalités d’extension produit (export, partage, audio avance, capture vocale intelligente).

### Story 4.1: Exporter les notes en format tabulaire

As a producteur,
I want exporter mes notes en CSV (puis formats etendus),
So that je peux les exploiter dans mes outils externes.

**Acceptance Criteria:**

**Given** une collection de notes
**When** l’utilisateur declenche un export
**Then** un fichier exporte est genere avec les champs structures essentiels
**And** les informations tags/timecode/description restent exploitables

**Given** un sous-ensemble filtre
**When** l’utilisateur exporte
**Then** seules les notes filtrees sont incluses dans l’export

### Story 4.2: Partager une note ou un ensemble de notes

As a producteur,
I want partager une note unique ou une selection,
So that je peux collaborer ou echanger des idées avec d’autres.

**Acceptance Criteria:**

**Given** une note ou une selection filtree
**When** l’utilisateur lance le partage
**Then** un format de partage cohérent est produit
**And** le contenu partage conserve les informations utiles (metadonnees, timecode, description, tags)

**Given** une collection complète
**When** l’utilisateur choisit de partager en masse
**Then** le système prepare un partage conforme au volume selectionne

### Story 4.3: Introduire l’ecoute d’extrait et la boucle avancee

As a producteur,
I want ecouter rapidement un extrait et boucler proprement une zone,
So that je peux reanalyser un EMI sans quitter mon flux creatif.

**Acceptance Criteria:**

**Given** une note avec reference temporelle exploitable
**When** l’utilisateur active l’ecoute d’extrait
**Then** l’extrait cible est lu conformement aux contraintes techniques/legales validees

**Given** un mode boucle active
**When** l’utilisateur lit la zone
**Then** la repetition est stable et musicalement exploitable
**And** les limites de la boucle sont controlables

### Story 4.4: Capture vocale avancee phrase unique avec pre-remplissage

As a producteur,
I want dicter une note complète en une seule phrase,
So that l’app pre-remplisse automatiquement les champs et accelere fortement la saisie.

**Acceptance Criteria:**

**Given** une phrase dictee contenant des infos structurees
**When** le système analyse la phrase
**Then** les champs detectes (artist, album, track, genre, timecode, event, etc.) sont pre-remplis

**Given** une extraction partielle ou ambigue
**When** le résultat est presente
**Then** l’utilisateur peut corriger rapidement les champs avant validation
**And** aucune donnée confirmee n’est perdue

### Story 4.5: Preparer l’évolutivité roadmap sans casser le cœur V1

As a product owner,
I want integrer ces extensions sans degrader la valeur cœur capture/recherche,
So that le produit grandit sans perdre sa simplicite initiale.

**Acceptance Criteria:**

**Given** l’ajout progressif de fonctionnalités post-MVP
**When** elles sont planifiees et deployees
**Then** les flux cœur V1 restent stables et cohérents
**And** la roadmap conserve une separation claire entre fondation et extensions

## Sprint V1 - Stories dev prêtes a coder (derivees du backlog UX)

### Définition of Done (commune a toutes les stories V1)

- Tests passes (unitaires et/ou integration selon la story).
- États de succes/erreur/aucun résultat couverts.
- Comportement valide sur iOS et Android.
- Accessibilité de base verifiee (lisibilite, cibles tactiles, contrastes).
- Aucune regression sur capture/recherche existantes.

### Story V1.1: Mettre en place la navigation principale par onglets

As a producteur,  
I want naviguer via `Accueil`, `Capture`, `Recherche`, `Parametres`,  
So that j’accede rapidement aux actions principales sans me perdre.

**Source backlog UX:** UX-001, UX-002  
**Acceptance Criteria (techniques):**
- Bottom tabs presentes sur les écrans racine.
- Header cohérent sur vues empilees, retour en haut gauche.
- Changement d’onglet conserve l’état utile de chaque onglet.
- Navigation fonctionnelle identique iOS/Android (hors micro-variantes natives).

### Story V1.2: Implémenter l’écran Accueil "Hub Équilibre"

As a producteur,  
I want un accueil simple avec 2 actions principales,  
So that je choisis vite entre capturer et retrouver une idée.

**Source backlog UX:** UX-010, UX-011, UX-012  
**Acceptance Criteria (techniques):**
- Deux CTA visibles sans scroll: `Capturer un EMI`, `Retrouver une idee`.
- Si aucune note: état vide avec message clair + CTA capture.
- Si notes existantes: bloc "dernieres notes" (3-5 items) ouvrant le détail en 1 tap.

### Story V1.3: Construire le formulaire Capture EMI (obligatoires + optionnels)

As a producteur,  
I want saisir rapidement une note EMI complète,  
So that je n’oublie pas les détails utiles pour la session studio.

**Source backlog UX:** UX-020, UX-021, UX-023  
**Implementation contract:** `_bmad-output/planning-artifacts/implementation-contract-v1-capture.md`  
**Acceptance Criteria (techniques):**
- Champs obligatoires en tete (ordre strict): Artist, Album, Track, Genre, Timecode, Event.
- Bloc optionnels replie par défaut, depliable en 1 action.
- Validation bloquante si obligatoire manquant avec message explicite.
- Si sortie avec modifications non enregistrees: confirmation requise.

### Story V1.4: Afficher le feedback de sauvegarde et les suites d’action

As a producteur,  
I want une confirmation claire après enregistrement,  
So that je decide immediatement la suite.

**Source backlog UX:** UX-022  
**Acceptance Criteria (techniques):**
- Affichage d’un feedback "note enregistrée" après save réussi.
- Trois actions disponibles: `Voir la note`, `Nouvelle capture`, `Retour accueil`.
- Temps de confirmation cohérent avec NFR3 (retour utilisateur rapide).

### Story V1.5: Implémenter la recherche texte + aide operateurs

As a producteur,  
I want rechercher avec une syntaxe simple mais puissante,  
So that je retrouve vite les idées pertinentes.

**Source backlog UX:** UX-030, UX-031  
**Acceptance Criteria (techniques):**
- Barre de recherche prioritaire en haut de l’écran.
- Aide integrée pour `OU implicite`, `+` (ET), `-` (exclusion).
- Recherche insensible casse/accents.
- Résultats retournes en respectant FR9-FR14 et contraintes NFR1.

### Story V1.6: Ajouter filtres rapides et liste de résultats compacte

As a producteur,  
I want combiner texte et filtres visuels,  
So that je reduis vite la liste a 4-5 idées exploitables.

**Source backlog UX:** UX-032, UX-033, UX-034  
**Acceptance Criteria (techniques):**
- Filtres rapides: genre, tags, artiste, periode.
- État actif/inactif visible pour chaque filtre.
- Liste résultats compacte lisible (infos EMI essentielles).
- État "aucun résultat" avec au moins 3 suggestions actionnables.

### Story V1.7: Construire Détail note avec edition/suppression securisees

As a producteur,  
I want consulter puis ajuster une note,  
So that ma base reste exploitable et propre.

**Source backlog UX:** UX-040, UX-041  
**Acceptance Criteria (techniques):**
- Détail affiche les champs obligatoires en priorité visuelle.
- Action `Modifier` ouvre formulaire pre-rempli.
- Action `Supprimer` demande confirmation avant exécution.
- Note supprimee retiree de toutes les listes locales.

### Story V1.8: Preserver le contexte de recherche au retour du détail

As a producteur,  
I want revenir aux résultats sans perdre mon contexte,  
So that je compare plusieurs notes rapidement.

**Source backlog UX:** UX-042  
**Acceptance Criteria (techniques):**
- Retour détail -> résultats conserve requete et filtres.
- Position de scroll conservee.
- Aucun rechargement destructif du contexte en retour.

### Story V1.9: Ajouter les paramètres utilitaires V1

As a producteur,  
I want regler le theme et revoir l’aide recherche,  
So that l’app reste confortable et facile a utiliser.

**Source backlog UX:** UX-050, UX-051  
**Acceptance Criteria (techniques):**
- Toggle Light/Dark avec persistance entre sessions.
- Panneau d’aide recherche simple, exemples concrets.
- Parité de rendu et comportements sur iOS/Android.

### Story V1.10: Couvrir les exigences transverses offline et accessibilité

As a producteur,  
I want une expérience robuste même sans reseau,  
So that je peux capturer/rechercher partout sans friction.

**Source backlog UX:** UX-060, UX-061, UX-062  
**Acceptance Criteria (techniques):**
- Indicateur offline/online visible sur écrans critiques.
- Capture/recherche locale non bloquee hors ligne.
- Contrastes, tailles, cibles tactiles et lisibilite conformes aux règles UX.
- Iconographie cohérente sur capture/recherche/détail.

## Plan de priorisation implémentation (S1 / S2 / S3)

### Objectif de séquencing

Livrer d’abord la boucle de valeur complète "capturer -> retrouver -> exploiter" avec un minimum de risque technique, puis ajouter les finitions UX.

### Sprint 1 (fondations + capture complète)

Stories:
- V1.1 Navigation principale par onglets
- V1.2 Écran Accueil "Hub Équilibre"
- V1.3 Formulaire Capture EMI
- V1.4 Feedback de sauvegarde

Résultat attendu fin S1:
- Un utilisateur peut ouvrir l’app, créer une note EMI complète, l’enregistrer et confirmer visuellement la réussite.

Dépendances:
- V1.1 est prerequis de V1.2/V1.3.
- V1.3 est prerequis de V1.4.

### Sprint 2 (recherche + détail exploitable)

Stories:
- V1.5 Recherche texte + aide operateurs
- V1.6 Filtres rapides + résultats
- V1.7 Détail note + edition/suppression
- V1.8 Preservation du contexte de recherche

Résultat attendu fin S2:
- Un utilisateur peut retrouver rapidement des idées pertinentes, ouvrir une note, la modifier/supprimer, puis revenir à ses résultats sans perdre son contexte.

Dépendances:
- V1.5 prerequis de V1.6.
- V1.6 prerequis de V1.8.
- V1.7 peut avancer en parallèle de V1.6, mais V1.8 dépend de la navigation résultats <-> détail.

### Sprint 3 (qualité produit + confort usage)

Stories:
- V1.9 Paramètres utilitaires (theme + aide)
- V1.10 Exigences transverses offline/accessibilité/iconographie

Résultat attendu fin S3:
- Expérience stable, lisible, robuste hors ligne et confortable sur iOS/Android.

Dépendances:
- V1.10 commencé des S1 en continu (fil rouge qualité), puis se clôture en S3 pour vérification globale.

## Matrice rapide des dépendances

- V1.0 -> V1.1, V1.2, V1.3, V1.5
- V1.1 -> V1.2, V1.3, V1.5
- V1.3 -> V1.4
- V1.5 -> V1.6
- V1.6 + V1.7 -> V1.8
- V1.1 -> V1.9
- (S1+S2+S3) -> V1.10 validation finale transverse

## Jalons de validation

- Jalon A (fin S1): création EMI complète en moins d’1 minute.
- Jalon B (fin S2): récupération d’idée pertinente via recherche/filtres en moins de 2 minutes.
- Jalon C (fin S3): parité iOS/Android + états offline/accessibilité vérifiés.

## Sprint 1 prêt à exécuter (plan opérationnel)

Scope S1 confirmé:
- V1.0 Bootstrap projet depuis starter Expo
- V1.1 Navigation principale par onglets
- V1.2 Écran Accueil "Hub Équilibre"
- V1.3 Formulaire Capture EMI
- V1.4 Feedback de sauvegarde

### Ordre d’implémentation recommandé (jour par jour)

Jour 1:
1. Initialiser le projet depuis starter Expo TypeScript.
2. Poser la structure `src/app`, `src/features`, `src/domain`, `src/data`, `src/shared`.
3. Configurer les scripts qualité minimaux (lint/test) et le socle de navigation.

Jour 2:
1. Implémenter la navigation racine (tabs + structure écrans).
2. Poser les routes/ids écrans et la convention de header/retour.
3. Ajouter des données mock locales pour accélérer l’intégration UI.

Jour 3:
1. Implémenter l’écran `Accueil` (2 CTA + état vide).
2. Connecter CTA `Capturer un EMI` vers écran `Capture`.
3. Ajouter bloc "dernières notes" (mock puis branchement local store).

Jour 4:
1. Implémenter formulaire `Capture` (obligatoires d’abord).
2. Ajouter section optionnels repliable.
3. Ajouter validation obligatoire + messages d’erreur clairs.

Jour 5:
1. Brancher enregistrement local + feedback post-save (3 actions).
2. Ajouter protection sortie formulaire (modifs non sauvegardees).
3. Stabilisation iOS/Android, tests smoke et revue UX rapide.

### Checklist exécution (Définition of Ready story S1)

Avant de coder chaque story:
- Maquette textuelle de l’écran validee dans ce document.
- Liste des composants UI nécessaires identifiée.
- Données d’entrée/sortie de la story clarifiees.
- Cas d’erreur principaux identifiés.
- Critere d’acceptation relu et compris par le dev.

### Tests minimum par story S1

V1.0 Bootstrap:
- Test: projet créé via starter Expo TypeScript.
- Test: structure dossiers cible en place (`app/features/domain/data/shared`).
- Test: scripts de base (`lint`, `test`) exécutables.

V1.1 Navigation:
- Test: les 4 onglets s’affichent.
- Test: switch onglet ne crash pas et conserve l’état de base.
- Test: retour header fonctionne sur vues empilees.

V1.2 Accueil:
- Test: affichage des 2 CTA sans scroll.
- Test: état vide visible si aucune note.
- Test: tap sur une note recente ouvre le détail (ou placeholder détail si non livre).

V1.3 Capture:
- Test: champs obligatoires visibles en premier.
- Test: submission refusee si un obligatoire manque.
- Test: section optionnels se replie/deplie correctement.
- Test: clavier natif fonctionnel iOS/Android.

V1.4 Feedback save:
- Test: après save réussi, message confirme l’enregistrement.
- Test: les 3 actions (`Voir la note`, `Nouvelle capture`, `Retour accueil`) sont cliquables.
- Test: quitter avec changements non sauvegardes affiche confirmation.

### Critere Go / No-Go fin Sprint 1

Go si:
- Le socle starter Expo + structure architecture est en place.
- Flux complet `Accueil -> Capture -> Save -> Feedback` fonctionne sur iOS et Android.
- Aucun bug bloquant sur navigation ou enregistrement local.
- Les champs obligatoires sont effectivement imposes.
- Le temps ressenti du flux complet reste inferieur a 1 minute en usage normal.

No-Go si:
- Sauvegarde locale instable ou perte de données.
- Validation obligatoire incohérente.
- Navigation retour non fiable.

### Risques S1 et mitigation rapide

Risque: complexite prematuree du store local.  
Mitigation: commencer simple (schema minimal note + repository local unique), optimisations plus tard.

Risque: divergence iOS/Android sur navigation.  
Mitigation: valider chaque story sur les 2 plateformes le jour même, pas en fin de sprint.

Risque: formulaire trop long percu comme lourd.  
Mitigation: obligatoires tres courts en premier + optionnels repliables par défaut.

## Ticket de demarrage dev - V1.1 Navigation principale

## Ticket de demarrage dev - V1.0 Bootstrap projet depuis starter Expo

ID: V1.0  
Titre: Initialiser le projet depuis starter Expo TypeScript et poser la structure de base  
Priorité: Critique (pré-requis de toutes les stories S1)

### Objectif concret

Créer un socle de projet homogène pour éviter les divergences d’implémentation dès le départ.

### Portee technique (in scope)

- Initialisation via starter Expo TypeScript validé en architecture.
- Mise en place de la structure source cible (`app/features/domain/data/shared`).
- Ajout des scripts qualité minimaux (lint/test).
- Vérification du lancement local iOS/Android.

### Hors scope

- Implémentation métier capture/recherche.
- Design final.
- Intégrations externes.

### Checklist implémentation (ordre recommandé)

1. Créer le projet via `npx create-expo-app@latest ...`.
2. Structurer `src/` selon l’architecture validée.
3. Ajouter scripts lint/test.
4. Vérifier build/lancement.
5. Commit de baseline technique.

### Critères d’acceptation techniques (DoD story V1.0)

- Projet initialisé en Expo TypeScript.
- Structure de dossiers cible présente.
- App démarre en local sans erreur bloquante.
- Scripts qualité de base exécutables.

### Plan de tests minimum (copier-coller QA)

Test 1 - création projet  
- Exécuter la commande starter Expo.  
- Résultat attendu: projet généré sans erreur.

Test 2 - structure cible  
- Vérifier présence des dossiers architecture cible.  
- Résultat attendu: arborescence conforme.

Test 3 - exécution locale  
- Lancer l’app en dev.  
- Résultat attendu: ouverture correcte sur iOS/Android.

### Critère de sortie pour passer à V1.1

V1.0 est terminé seulement si le socle technique est stable et que les stories S1 peuvent démarrer sans refonte de structure.

## Ticket de demarrage dev - V1.1 Navigation principale

ID: V1.1  
Titre: Mettre en place la navigation principale par onglets  
Priorité: Critique (blocant des stories S1 suivantes)

### Objectif concret

Livrer un squelette d’application navigable avec 4 onglets racine:
- `Accueil`
- `Capture`
- `Recherche`
- `Parametres`

et une convention commune de header/retour pour les vues empilees.

### Portee technique (in scope)

- Initialiser le conteneur de navigation racine.
- Declarer les 4 routes onglets.
- Creer les écrans placeholder minimaux (titre + zone contenu vide).
- Définir un composant header commun (titre + retour si nécessaire).
- Poser la règle de preservation d’état basique par onglet.

### Hors scope (pour éviter la derive)

- Logique métier de capture/recherche.
- Persistance locale complète.
- Design visuel final (tokens, pictos definitifs).
- Gestion avancee des erreurs reseau.

### Checklist implémentation (ordre recommande)

1. Creer module/navigation (routes + types de params).
2. Declarer `TabNavigator` avec les 4 onglets.
3. Ajouter `Stack` interne par onglet si nécessaire pour écrans futurs.
4. Implémenter `ScreenAccueil`, `ScreenCapture`, `ScreenRecherche`, `ScreenParametres` en version placeholder.
5. Ajouter header commun et comportement retour standard.
6. Ajouter tests smoke navigation.
7. Vérifier manuellement sur iOS + Android.

### Contrat de nommage recommande

- Écrans:
  - `AccueilScreen`
  - `CaptureScreen`
  - `RechercheScreen`
  - `ParametresScreen`
- Route names:
  - `TAB_ACCUEIL`
  - `TAB_CAPTURE`
  - `TAB_RECHERCHE`
  - `TAB_PARAMETRES`

### Critères d’acceptation techniques (DoD story V1.1)

- L’app demarre sur `Accueil`.
- Les 4 onglets sont visibles et cliquables.
- Le switch d’onglet fonctionne sans crash.
- Le titre du header correspond à l’onglet actif.
- Le bouton retour apparait uniquement sur les vues non-racine.
- Le changement d’onglet ne reinitialise pas brutalement l’état de base de chaque onglet.
- Build et lancement OK sur iOS et Android.

### Plan de tests minimum (copier-coller QA)

Test 1 - affichage onglets  
- Ouvrir l’app.  
- Vérifier presence des 4 onglets en bas.  
- Résultat attendu: 4 onglets visibles avec labels corrects.

Test 2 - navigation inter-onglets  
- Taper successivement sur Capture, Recherche, Paramètres, Accueil.  
- Résultat attendu: l’écran actif change correctement a chaque tap.

Test 3 - stabilité navigation  
- Refaire 10 cycles de switch entre onglets.  
- Résultat attendu: aucun crash, aucun freeze.

Test 4 - header cohérent  
- Vérifier le titre du header sur chaque onglet racine.  
- Résultat attendu: titre correct et cohérent avec l’onglet.

Test 5 - parité plateforme  
- Exécuter tests 1 a 4 sur iOS puis Android.  
- Résultat attendu: comportement equivalent sur les 2 plateformes.

### Risques techniques immediats

- Mauvais choix initial de structure nav (tabs vs stack imbriques).  
  -> Mitigation: tabs racine + stack local par onglet des maintenant.

- Couplage prematuré UI/métier.  
  -> Mitigation: placeholders purs sans logique métier.

### Critere de sortie pour passer a V1.2

V1.1 est termine seulement si les tests minimum passent sur iOS et Android et que la base de navigation permet d’ajouter les écrans Accueil/Capture sans refactor structurel.

## Ticket de demarrage dev - V1.2 Écran Accueil "Hub Équilibre"

ID: V1.2  
Titre: Implémenter l’écran Accueil avec 2 CTA principaux  
Priorité: Haute

### Objectif concret

Livrer un écran `Accueil` simple et actionnable qui permet en 1 tap:
- de demarrer une capture EMI,
- de lancer une recherche d’idées.

L’écran doit aussi gerer l’état vide et, si des notes existent, afficher un apercu "dernieres notes".

### Portee technique (in scope)

- Construire layout `Accueil` mobile portrait.
- Ajouter les 2 CTA principaux:
  - `Capturer un EMI`
  - `Retrouver une idee`
- Ajouter logique d’état vide.
- Ajouter bloc "dernieres notes" (3 a 5 items max).
- Relier les actions aux routes `Capture` et `Recherche`.

### Hors scope

- Design final pixel-perfect.
- Algorithme de tri complexe des notes recentes.
- Détail note complet (si non livre, placeholder détail autorise).
- Suggestions intelligentes personnalisees.

### Checklist implémentation (ordre recommande)

1. Creer composant `AccueilScreen` structure (header + contenu).
2. Poser section CTA primaire (2 boutons de même poids visuel).
3. Brancher navigation:
   - CTA capture -> `TAB_CAPTURE`
   - CTA recherche -> `TAB_RECHERCHE`
4. Ajouter état vide si aucune note locale.
5. Ajouter bloc "dernieres notes" si notes disponibles.
6. Rendre chaque item cliquable vers détail (ou placeholder détail).
7. Exécuter tests UX/func minimum iOS + Android.

### Contrat UX a respecter

- Les 2 CTA doivent etre visibles sans scroll sur smartphone standard.
- Aucun jargon dans les textes.
- Hierarchie visuelle: actions d’abord, contenu secondaire ensuite.
- Écran lisible en Light et Dark (même sans theming final).

### Critères d’acceptation techniques (DoD story V1.2)

- `Accueil` affiche les 2 CTA principaux au-dessus de la ligne de flottaison.
- Taper `Capturer un EMI` ouvre l’écran capture.
- Taper `Retrouver une idee` ouvre l’écran recherche.
- Si 0 note: message d’état vide + CTA capture visibles.
- Si notes > 0: bloc "dernieres notes" affiche 3 a 5 items max.
- Tap sur une note recente ouvre une vue détail (ou placeholder détail route valide).
- Aucun crash en navigation aller/retour depuis `Accueil`.

### Plan de tests minimum (copier-coller QA)

Test 1 - CTA visibles  
- Ouvrir `Accueil`.  
- Résultat attendu: les 2 CTA sont visibles sans scroll.

Test 2 - Navigation vers Capture  
- Taper `Capturer un EMI`.  
- Résultat attendu: ouverture de l’écran capture.

Test 3 - Navigation vers Recherche  
- Revenir `Accueil`, taper `Retrouver une idee`.  
- Résultat attendu: ouverture de l’écran recherche.

Test 4 - État vide  
- Lancer avec dataset vide.  
- Résultat attendu: message état vide + CTA capture affiches.

Test 5 - État avec données  
- Lancer avec au moins 5 notes locales.  
- Résultat attendu: bloc "dernieres notes" visible avec maximum 5 items.

Test 6 - Ouverture note recente  
- Taper un item du bloc recent.  
- Résultat attendu: ouverture détail/placeholder détail sans erreur.

Test 7 - Parité plateforme  
- Rejouer tests 1 a 6 sur iOS puis Android.  
- Résultat attendu: comportement equivalent.

### Risques techniques immediats

- Données recentes non disponibles au moment du rendu.  
  -> Mitigation: fallback propre (skeleton ou état vide explicite).

- Texte CTA trop long sur petits écrans.  
  -> Mitigation: labels courts, test sur petites diagonales.

### Critere de sortie pour passer a V1.3

V1.2 est termine seulement si l’utilisateur peut demarrer capture/recherche depuis Accueil sans friction et si les états vide/avec données sont tous les deux valides sur iOS et Android.

## Ticket de demarrage dev - V1.3 Formulaire Capture EMI

ID: V1.3  
Titre: Construire le formulaire de capture EMI (obligatoires + optionnels)  
Priorité: Critique

### Objectif concret

Permettre à l’utilisateur de creer une note EMI rapidement, avec:
- les champs obligatoires en premier,
- les champs optionnels accessibles sans surcharger l’écran,
- une validation claire avant enregistrement.

### Portee technique (in scope)

- Écran `Capture` avec formulaire vertical mobile.
- Champs obligatoires:
  - Artist
  - Album
  - Track
  - Genre
  - Timecode
  - Event
- Section optionnels repliable:
  - Track Number, Duration, Tempo (BPM), Label, Year, Grouping (Compilation/Mix), Comments
- Validation formulaire (obligatoires + format timecode basique).
- Protection sortie écran si modifications non sauvegardees.

### Hors scope

- Auto-completion avancee (artistes/albums intelligents).
- Parsing vocal avance phrase unique (post-MVP).
- Vérification metadonnees externe.
- Optimisation finale micro-copy/pictos.

### Checklist implémentation (ordre recommande)

1. Creer structure formulaire + ordre champs obligatoires.
2. Ajouter composants d’input adaptes mobile (texte/numerique/multiligne).
3. Implémenter section `Optionnels` repliee par défaut.
4. Ajouter validation:
   - presence des obligatoires,
   - controle timecode non vide et format acceptable.
5. Afficher erreurs champ par champ, sans jargon.
6. Ajouter gestion "dirty form" (modifs non sauvegardees).
7. Brancher action `Enregistrer` vers couche de persistance locale.
8. Tester flux complet sur iOS et Android.

### Contrat UX a respecter

- Les champs obligatoires doivent etre visibles avant les optionnels.
- La distinction `Event` vs `Comments` doit etre explicite.
- Une seule action principale dominante: `Enregistrer`.
- Aucun blocage inutile sur les champs optionnels.

### Critères d’acceptation techniques (DoD story V1.3)

- Le formulaire affiche les 6 obligatoires en tete dans l’ordre defini.
- La section optionnels est repliee par défaut et depliable en 1 action.
- Soumission refusee si un obligatoire manque, avec indication precise.
- Soumission autorisee si optionnels vides.
- `Event` et `Comments` sont 2 champs distincts en stockage.
- Si l’utilisateur tente de quitter avec formulaire modifié non sauvegarde:
  - une confirmation s’affiche,
  - aucune donnée n’est perdue silencieusement.

### Plan de tests minimum (copier-coller QA)

Test 1 - ordre et visibilite obligatoires  
- Ouvrir `Capture`.  
- Résultat attendu: les 6 champs obligatoires sont visibles en priorité.

Test 2 - validation obligatoire  
- Laisser un obligatoire vide puis tenter `Enregistrer`.  
- Résultat attendu: enregistrement bloque + message clair sur champ manquant.

Test 3 - optionnels non bloquants  
- Laisser tous les optionnels vides et remplir obligatoires.  
- Résultat attendu: enregistrement autorise.

Test 4 - distinction Event/Comments  
- Remplir les 2 champs avec contenus differents puis enregistrer.  
- Résultat attendu: les 2 valeurs sont conservees separement.

Test 5 - section optionnels  
- Replier/deplier plusieurs fois.  
- Résultat attendu: comportement stable sans perte de saisie.

Test 6 - sortie avec modifications non sauvegardees  
- Saisir des données puis tenter retour sans sauvegarder.  
- Résultat attendu: popup de confirmation visible.

Test 7 - parité plateforme  
- Rejouer tests 1 a 6 sur iOS puis Android.  
- Résultat attendu: comportement equivalent.

### Risques techniques immediats

- Validation trop stricte sur timecode (friction inutile).  
  -> Mitigation: accepter format simple V1, durcir plus tard si besoin.

- Formulaire trop long sur petits écrans.  
  -> Mitigation: prioriser obligatoires + optionnels replis + scroll fluide.

- Perte d’état au rerender.  
  -> Mitigation: état formulaire centralise, tests "dirty form" repetes.

### Critere de sortie pour passer a V1.4

V1.3 est termine seulement si un utilisateur peut saisir puis valider une note EMI complète sans confusion, et si les garde-fous (validation + confirmation sortie) sont verifies sur iOS et Android.

## Ticket de demarrage dev - V1.4 Feedback de sauvegarde et suites d’action

ID: V1.4  
Titre: Afficher un feedback clair après enregistrement + proposer 3 suites d’action  
Priorité: Haute

### Objectif concret

Après la sauvegarde d’une note EMI, fournir un retour utilisateur immediat et permettre un enchainement naturel via 3 choix:
- `Voir la note`
- `Nouvelle capture`
- `Retour accueil`

### Portee technique (in scope)

- Detection explicite du succes d’enregistrement.
- Affichage d’un feedback visible (toast, banniere ou écran de confirmation).
- Presentation des 3 actions post-save.
- Navigation associee a chaque action.
- Gestion minimale des cas d’echec de sauvegarde.

### Hors scope

- Système de notifications avancees.
- Historique complet des confirmations.
- Animations complexes de transition.
- Tracking analytics avance (peut etre ajouté en Epic 3).

### Checklist implémentation (ordre recommande)

1. Ajouter retour de statut de la couche save (succes/echec + message).
2. Afficher feedback succes immediat après save.
3. Ajouter 3 CTA post-save:
   - `Voir la note` -> ouvre détail de la note creee
   - `Nouvelle capture` -> reinitialise formulaire capture
   - `Retour accueil` -> ouvre onglet Accueil
4. Gérer le cas echec save (message clair + option `Reessayer`).
5. Éviter les doubles soumissions (debounce ou bouton desactive pendant save).
6. Vérifier comportement iOS/Android.

### Contrat UX a respecter

- Le feedback doit etre visible sans ambiguïté.
- Le texte doit rester court, concret, sans jargon.
- Les 3 actions post-save doivent etre immediatement compréhensibles.
- L’utilisateur ne doit jamais se demander "ma note est-elle enregistrée ?".

### Critères d’acceptation techniques (DoD story V1.4)

- Après un save réussi, un message explicite confirme l’enregistrement.
- Les 3 actions post-save sont presentes et fonctionnelles.
- `Voir la note` ouvre le détail de la note nouvellement creee.
- `Nouvelle capture` ouvre un formulaire vide prêt a saisir.
- `Retour accueil` ramene au hub d’accueil sans crash.
- En cas d’echec save, un message d’erreur actionnable s’affiche.
- Aucune creation de doublon si l’utilisateur tapote plusieurs fois `Enregistrer`.

### Plan de tests minimum (copier-coller QA)

Test 1 - feedback succes  
- Remplir formulaire valide puis enregistrer.  
- Résultat attendu: message visible "note enregistrée" (ou equivalent).

Test 2 - action Voir la note  
- Après save, taper `Voir la note`.  
- Résultat attendu: ouverture détail de la note qui vient d’etre creee.

Test 3 - action Nouvelle capture  
- Après save, taper `Nouvelle capture`.  
- Résultat attendu: formulaire reset, champs vides (hors valeurs par défaut eventuelles).

Test 4 - action Retour accueil  
- Après save, taper `Retour accueil`.  
- Résultat attendu: retour sur onglet Accueil sans erreur.

Test 5 - prevention double soumission  
- Appuyer rapidement plusieurs fois sur `Enregistrer`.  
- Résultat attendu: une seule note creee.

Test 6 - gestion echec sauvegarde  
- Simuler echec persistance locale.  
- Résultat attendu: message d’erreur clair + option de retry.

Test 7 - parité plateforme  
- Rejouer tests 1 a 6 sur iOS puis Android.  
- Résultat attendu: comportement equivalent.

### Risques techniques immediats

- Multiples saves concurrents provoquant doublons.  
  -> Mitigation: verrouillage temporaire du bouton save.

- Ambiguïté entre toast ephemere et confirmation durable.  
  -> Mitigation: feedback visible + actions explicites tant que l’utilisateur n’a pas choisi.

- Navigation cassée si ID note non remonte après save.  
  -> Mitigation: contrat de retour de la persistence: `savedNoteId` obligatoire en succes.

### Critere de sortie fin Sprint 1

S1 est considere termine seulement si le flux complet `Accueil -> Capture -> Save -> suite d’action` est stable, testee sur iOS/Android, et ne laisse aucune ambiguïté sur la réussite de l’enregistrement.

## Ticket de demarrage dev - V1.5 Recherche texte + aide operateurs

ID: V1.5  
Titre: Implémenter la recherche texte souple avec aide integree  
Priorité: Critique (demarrage Sprint 2)

### Objectif concret

Permettre une recherche rapide et tolerante pour retrouver des idées EMI via:
- texte libre (OU implicite),
- `+` pour ET explicite,
- `-` pour exclusion,
- insensibilite casse/accents.

### Portee technique (in scope)

- Barre de recherche prioritaire en haut de `Recherche`.
- Parsing minimal des operateurs `+` et `-`.
- Moteur de matching texte local (titre, artiste, album, genre, description, tags).
- Normalisation casse/accents.
- Aide syntaxe courte visible dans l’écran.

### Hors scope

- Moteur semantique avance (NLP).
- Correction orthographique intelligente.
- Historique de recherche personnalise.

### Checklist implémentation

1. Creer champ recherche + état requete.
2. Implémenter normalisation texte (lowercase + suppression accents).
3. Parser requete en termes:
   - termes simples (OU implicite),
   - termes obligatoires `+`,
   - termes exclus `-`.
4. Exécuter filtrage local sur dataset notes.
5. Afficher aide syntaxe compacte avec exemples.
6. Couvrir tests unitaires parser + matching.
7. Vérifier perf percue sur dataset cible V1.

### Critères d’acceptation techniques

- Une requete simple retourne des résultats pertinents sans syntaxe speciale.
- Les termes `+` sont obligatoires dans les résultats.
- Les termes `-` sont exclus des résultats.
- La recherche est insensible à la casse et aux accents.
- L’aide operateurs est visible et comprehensible.

### Plan de tests minimum

Test 1: `arpege basse` -> OU implicite.  
Test 2: `+arpege +basse` -> ET strict.  
Test 3: `sample -acoustique` -> exclusion.  
Test 4: `melodie` vs `MÉLODIE` -> memes résultats.  
Test 5: aide syntaxe visible sur écran Recherche.

### Critere de sortie pour passer a V1.6

V1.5 est termine si les operateurs de base sont fonctionnels, compris par l’utilisateur, et valides sur iOS/Android.

## Ticket de demarrage dev - V1.6 Filtres rapides + liste résultats

ID: V1.6  
Titre: Ajouter filtres rapides et vue résultats compacte  
Priorité: Haute

### Objectif concret

Permettre de reduire rapidement une recherche via filtres tactiles et visualiser une liste exploitable en session.

### Portee technique (in scope)

- Filtres rapides: genre, tags, artiste, periode.
- États visuels actif/inactif.
- Combinaison filtres + requete texte.
- Liste résultats compacte (infos essentielles EMI).
- État `Aucun resultat` avec suggestions.

### Hors scope

- Filtres multi-niveaux complexes.
- Sauvegarde de presets filtres.
- Tri avance personnalise.

### Checklist implémentation

1. Creer composants filtre rapide (chips/boutons).
2. Brancher filtre state + application sur dataset.
3. Combiner résultat filtre avec moteur V1.5.
4. Implémenter composant ligne résultat compacte.
5. Ajouter état `Aucun resultat` + 3 suggestions actionnables.
6. Tester UX tactile (activation/desactivation en 1 tap).

### Critères d’acceptation techniques

- Chaque filtre est activable/desactivable en 1 tap.
- Les filtres actifs sont visuellement distincts.
- Le cumul texte + filtres retourne des résultats cohérents.
- L’état aucun résultat propose au moins 3 pistes de correction.

### Plan de tests minimum

Test 1: activer/desactiver un filtre unique.  
Test 2: combiner 2+ filtres + texte.  
Test 3: retirer un filtre et vérifier recalcul.  
Test 4: provoquer zero résultat et vérifier suggestions.

### Critere de sortie pour passer a V1.7

V1.6 est termine si les filtres sont stables, lisibles, et reduisent efficacement la liste sans confusion.

## Ticket de demarrage dev - V1.7 Détail note + edition/suppression

ID: V1.7  
Titre: Construire le détail note avec actions de gestion  
Priorité: Haute

### Objectif concret

Permettre d’ouvrir une note EMI depuis les résultats, la consulter clairement, puis la modifier ou la supprimer en toute securite.

### Portee technique (in scope)

- Écran `DetailNote` structure par sections.
- Mise en avant champs obligatoires.
- Action `Modifier` (navigation vers formulaire pre-rempli).
- Action `Supprimer` avec confirmation.
- Synchronisation avec stockage local après edition/suppression.

### Hors scope

- Historique de versions de note.
- Corbeille/restauration.
- Partage social.

### Checklist implémentation

1. Creer écran détail et mapper toutes les données EMI.
2. Ajouter action `Modifier` (pre-remplissage formulaire).
3. Ajouter action `Supprimer` + modal de confirmation.
4. Mettre a jour listes après mutation (edit/delete).
5. Ajouter garde-fou sur erreur mutation locale.

### Critères d’acceptation techniques

- Les champs obligatoires sont identifiables d’un coup d’oeil.
- `Modifier` ouvre un formulaire avec valeurs existantes.
- `Supprimer` requiert confirmation explicite.
- Après suppression, la note n’apparait plus dans les résultats.

### Plan de tests minimum

Test 1: ouverture détail depuis résultat.  
Test 2: edition puis sauvegarde et vérification valeurs maj.  
Test 3: suppression avec confirmation puis absence dans listes.  
Test 4: annuler suppression -> note conservee.

### Critere de sortie pour passer a V1.8

V1.7 est termine si détail/edition/suppression sont fiables sans perte de données ni ambiguïté utilisateur.

## Ticket de demarrage dev - V1.8 Retour contexte recherche preserve

ID: V1.8  
Titre: Preserver requete/filtres/scroll au retour détail -> résultats  
Priorité: Critique (qualité usage recherche)

### Objectif concret

Permettre la comparaison rapide de plusieurs notes sans refaire sa recherche a chaque retour.

### Portee technique (in scope)

- Conservation de:
  - requete texte,
  - filtres actifs,
  - position scroll liste résultats.
- Restauration automatique après retour depuis détail.
- Compatibilite navigation iOS/Android.

### Hors scope

- Persistance longue duree du contexte après fermeture app.
- Multi-onglets de recherche simultanes.

### Checklist implémentation

1. Définir objet `SearchContext` (query, filters, scrollOffset).
2. Stocker contexte avant ouverture détail.
3. Restaurer contexte lors retour résultats.
4. Éviter rerender destructif de la liste.
5. Ajouter tests navigation retour repetee.

### Critères d’acceptation techniques

- Retour depuis détail conserve requete texte.
- Retour conserve filtres actifs.
- Retour conserve position de scroll.
- Aucun reset intempestif de liste au back.

### Plan de tests minimum

Test 1: recherche + filtre + scroll -> ouvrir détail -> retour.  
Attendu: même écran, même position.  
Test 2: repeter sur plusieurs notes successives.  
Attendu: contexte toujours stable.  
Test 3: valider même comportement iOS et Android.

### Critere de sortie fin Sprint 2

Sprint 2 est termine seulement si le flux complet `Recherche -> Résultats -> Détail -> Retour` est fluide, sans perte de contexte, et permet de retrouver/exploiter une idée en moins de 2 minutes en usage normal.

## Ticket de demarrage dev - V1.9 Paramètres utilitaires (theme + aide)

ID: V1.9  
Titre: Ajouter les paramètres utilitaires V1  
Priorité: Moyenne

### Objectif concret

Permettre à l’utilisateur de:
- basculer entre Light et Dark,
- retrouver facilement un rappel de syntaxe de recherche.

### Portee technique (in scope)

- Écran `Parametres` avec section `Apparence`.
- Toggle Light/Dark avec persistance locale.
- Section `Aide recherche` avec exemples concrets (`mot`, `+mot`, `-mot`).
- Application immediate du theme sur écrans principaux.

### Hors scope

- Thèmes personnalises par utilisateur.
- Synchronisation cloud des preferences.
- Centre d’aide complet multi-pages.

### Checklist implémentation

1. Creer `ParametresScreen` structure simple.
2. Ajouter toggle theme + stockage preference locale.
3. Brancher moteur de theme global app.
4. Ajouter bloc aide recherche court et lisible.
5. Vérifier rendu light/dark sur Accueil/Capture/Recherche/Détail.
6. Tester persistance après restart app.

### Critères d’acceptation techniques

- Le toggle theme change l’apparence sans redemarrage.
- La preference est conservee entre sessions.
- Le panneau aide recherche est accessible en moins de 2 taps depuis `Parametres`.
- Les exemples d’operateurs sont clairs et conformes au comportement reel.

### Plan de tests minimum

Test 1: bascule Light -> Dark -> Light.  
Attendu: changement immediat sans glitch majeur.  
Test 2: redemarrer app après choix Dark.  
Attendu: theme Dark conserve.  
Test 3: ouvrir aide recherche et vérifier exemples.  
Attendu: contenu lisible, sans jargon.

### Critere de sortie pour passer a V1.10

V1.9 est termine si l’utilisateur peut ajuster le theme et comprendre la syntaxe de recherche sans assistance externe.

## Ticket de demarrage dev - V1.10 Qualité transverse (offline + accessibilité + iconographie)

ID: V1.10  
Titre: Stabiliser les exigences transverses V1  
Priorité: Critique (gate de release)

### Objectif concret

Assurer que la V1 est robuste en conditions réelles:
- utilisable hors ligne sur les flux cœur,
- lisible/accesssible,
- visuellement cohérente via iconographie.

### Portee technique (in scope)

- Indicateur offline/online sur écrans critiques.
- Vérification capture/recherche locale hors ligne.
- Revue accessibilité de base:
  - contrastes,
  - tailles de texte,
  - cibles tactiles,
  - messages d’erreur compréhensibles.
- Harmonisation set d’icones sur Accueil/Capture/Recherche/Détail.

### Hors scope

- Audit accessibilité legal complet.
- Support lecteur d’écran avance exhaustif.
- Bibliotheque d’icones proprietaire complète.

### Checklist implémentation

1. Ajouter service état reseau + affichage statut.
2. Vérifier que capture/recherche locale fonctionnent sans reseau.
3. Passer revue écran par écran sur contrastes/taille/cibles tactiles.
4. Uniformiser icones (style, taille, sens).
5. Corriger messages d’erreur trop techniques.
6. Exécuter battery tests de regression sur flux S1/S2.

### Critères d’acceptation techniques

- Hors ligne, l’utilisateur peut toujours capturer et rechercher localement.
- L’état reseau est visible sans etre intrusif.
- Les écrans principaux respectent les règles de lisibilite definies.
- Les icones sont cohérentes et non ambigues.
- Aucun bug bloquant introduit sur les parcours déjà livres.

### Plan de tests minimum

Test 1: activer mode avion -> creer note -> rechercher note.  
Attendu: flux fonctionnel localement.  
Test 2: vérifier indicateur reseau online/offline.  
Attendu: état correct et comprehensible.  
Test 3: revue contrastes/tailles sur écrans principaux.  
Attendu: lisibilite acceptable en Light et Dark.  
Test 4: vérifier cibles tactiles boutons/onglets.  
Attendu: activables sans precision excessive.  
Test 5: regression S1/S2 complète.  
Attendu: aucun blocage critique.

### Critere de sortie fin Sprint 3 (et fin pack V1)

Sprint 3 est termine seulement si:
- les preferences utilisateur (theme) sont stables,
- les flux cœur fonctionnent hors ligne,
- les exigences d’accessibilité de base sont validees,
- et la V1 passe les tests de regression sans bug bloquant.

## Gate de release V1 (synthese finale)

La V1 est "release candidate" si et seulement si:
1. S1 valide: capture complète + feedback post-save.
2. S2 valide: recherche/filtres/détail avec retour contexte preserve.
3. S3 valide: qualité transverse (offline/accessibilité/cohérence UI).
4. Tests iOS + Android passes sur les parcours critiques.
