---
stepsCompleted:
  - "step-01-init"
  - "step-02-discovery"
  - "step-02b-vision"
  - "step-02c-executive-summary"
  - "step-03-success"
  - "step-04-journeys"
  - "step-05-domain"
  - "step-06-innovation"
  - "step-07-project-type"
  - "step-08-scoping"
  - "step-09-functional"
  - "step-10-nonfunctional"
  - "step-11-polish"
inputDocuments:
  - "_bmad-output/planning-artifacts/product-brief-Sparkay.md"
  - "_bmad-output/planning-artifacts/product-brief-Sparkay-distillate.md"
  - "docs/inputs/description-rapide.md"
workflowType: "prd"
documentCounts:
  briefCount: 2
  researchCount: 0
  brainstormingCount: 0
  projectDocsCount: 1
classification:
  projectType: "mobile_app"
  domain: "general"
  complexity: "low"
  projectContext: "brownfield"
---

# Product Requirements Document - Sparkay

**Author:** Guillaume
**Date:** 2026-04-22

## Executive Summary

Ce projet vise à résoudre un problème fréquent chez les producteurs de musique : les idées surgissent pendant l’écoute, mais sont difficiles à retrouver au moment de composer. Les outils généralistes (notes, mémos vocaux, tableurs) permettent de capturer, mais pas de récupérer rapidement des inspirations musicales contextualisées. Résultat : perte d’élan créatif, sessions ralenties, et épisodes de page blanche.

La solution proposée est une application mobile iOS/Android centrée sur deux actions clés : **capturer vite** et **retrouver vite**. L’utilisateur enregistre un moment d’inspiration avec des informations structurées (artist, album, track, genre, timecode, event, tags), puis relance sa session de production en filtrant ses idées selon son besoin du moment (genre, type de son, intention, période, etc.). L’objectif produit est clair : transformer l’écoute musicale quotidienne en matière créative immédiatement exploitable.

La V1 reste volontairement focalisée pour maximiser la valeur réelle : capture structurée, système de tags musical, recherche multi-critères performante. Les fonctions avancées (IA de suggestion, social, collaboration, desktop/tablette) sont explicitement hors périmètre initial. Cette stratégie permet de valider rapidement la promesse centrale : **récupérer en quelques secondes les idées pertinentes qui remettent l’utilisateur en action**.

### Ce qui rend ce produit special

Le différenciateur principal n’est pas la prise de note, mais la **vitesse de récupération utile** dans un contexte créatif. L’application est conçue pour le moment où un producteur bloque et a besoin de 4-5 idées pertinentes immédiatement, sans fouiller dans des notes désordonnées. Elle se positionne comme la couche manquante entre écoute et production, là où les alternatives actuelles restent soit trop génériques, soit orientées vers d’autres usages (sketch, découverte de samples, organisation générale).

L’insight cœur est simple : en production musicale, capturer une idée ne suffit pas; la valeur se crée quand cette idée redevient accessible au bon moment, avec le bon contexte, et en quelques secondes. Ce choix de conception guide tout le produit : structure légère, recherche orientée usage musical, interface mobile rapide, et réduction maximale de la friction.

## Project Classification

- **Project Type:** mobile_app
- **Domain:** general (outil créatif orienté production musicale)
- **Complexity:** low (sans contrainte réglementaire lourde identifiée à ce stade)
- **Project Context:** brownfield (documentation existante déjà en place pour cadrer le PRD)

## Success Criteria

### User Success

- L’utilisateur retrouve rapidement des idées pertinentes au moment où il bloque en session.
- L’utilisateur ressent une baisse claire de la frustration liée à la page blanche.
- L’utilisateur adopte un rituel simple : capturer pendant l’écoute, réutiliser pendant la production.
- Le moment "aha" est atteint quand l’utilisateur récupère 4-5 idées utiles en quelques actions et relance sa session immédiatement.

### Business Success

- À court terme (3 mois pilote), valider la valeur réelle du produit via usage et réutilisation, plus que via volume d’inscriptions.
- Identifiér un noyau d’utilisateurs actifs qui capturent et réutilisent régulièrement leurs idées.
- Préparer une base freemium crédible : valeur forte en gratuit (capture/recherche), valeur premium différenciante ensuite (écoute d’extraits/looping propre).
- À moyen terme (12 mois), confirmer une traction organique dans les communautés de producteurs.

### Technical Success

- Expérience mobile fluide et cohérente sur iOS et Android (parité fonctionnelle V1).
- Saisie d’une note suffisamment rapide pour être utilisable en contexte réel d’écoute mobile.
- Recherche/filtrage réactifs même avec un volume croissant de notes.
- Fiabilité des données : pas de perte de notes, qualité de récupération maintenue.
- UX simple pour limiter la fatigue liée aux tags.

### Measurable Outcomes

- **Temps de récupération d’une idée pertinente** : médiane < 60 secondes (pilote).
- **Taux d’usage en session** (idée retrouvée puis utilisée en production) : 30%+.
- **Taux de réutilisation des idées capturées** à 30 jours : 40%+.
- **Activation initiale** : au moins 10 captures et 3 récupérations utiles dans les 7 premiers jours.
- Mesure qualitative complémentaire : sentiment utilisateur de "déblocage rapide" lors des sessions.

## Product Scope

### MVP - Minimum Viable Product

- Application smartphone iOS + Android.
- Capture structurée avec champs **obligatoires** : artist, album, track, genre, timecode, event.
- Champs **optionnels** : track number, duration, tempo (BPM), label, year, grouping (Compilation/Mix), comments.
- Système de tags musicaux de base (taxonomie courte et pratique).
- Recherche multi-critères sur les champs et tags, orientée vitesse et simplicité.

### Growth Features (Post-MVP)

- Amélioration progressive de la taxonomie et des presets intelligents.
- Meilleure personnalisation de la récupération selon habitudes utilisateur.
- Expériences de distribution/activation avec communautés de producteurs.
- Exploration progressive de la valeur premium autour de l’écoute d’extraits.

### Vision (Future)

- Écoute d’extrait et lecture en boucle propre type DAW comme différenciation premium forte.
- Partage d’informations avec d’autres utilisateurs (entrée unique, sous-ensemble filtré, ou collection complète).
- Export des notes vers des formats externes (CSV, Excel, Google Sheets, etc.).

## User Journeys

### Producteur - Parcours principal (succès)

Alex est un producteur solo qui écoute de la musique chaque jour et compose le soir. En déplacement, il entend’un passage qui l’inspire et ouvre l’app. Il crée une entrée rapidement, renseigne les champs clés, ajouté un timecode, une note courte et quelques tags.

Plus tard en studio, Alex bloque sur une section. Il filtre ses notes par genre, type de son et intention. En moins d’une minute, il retrouve 4-5 idées pertinentes, choisit une piste et relance sa session. Son état émotionnel passe de la frustration potentielle à la confiance et à l’élan créatif.

### Producteur - Parcours edge case (récupération après échec partiel)

Maya, productrice intermédiaire, a beaucoup d’idées capturées mais des tags parfois incohérents. En session, sa recherche initiale ne retourne pas de résultats utiles. Elle élargit ses filtres, utilise le texte, puis corrige des tags sur certaines entrées.

Après ajustement, elle retrouve des idées adaptées à son besoin du moment. Elle débloque sa session et améliore en même temps sa méthode de saisie pour les prochaines recherches.

### Admin/Ops - Qualité de la taxonomie et des données

Un rôle admin/ops produit suit la qualité globale des tags. L’équipe constate des doublons et des catégories peu utilisées qui dégradent la recherche. L’admin analyse les usages, fusionne des tags, clarifie les libellés et simplifie la taxonomie.

Résultat: la recherche devient plus claire, plus rapide, et la réutilisation des notes s’améliore dans le temps.

### Support - Aide utilisateur et résolution d’incident

Un utilisateur remonte qu’il ne retrouve jamais ses idées. Le support vérifie sa façon de saisir, ses filtres, et les éventuelles incompréhensions du flux de recherche. La cause principale est identifiée (tags trop vagues, filtres trop stricts, ou mauvaise pratique de saisie).

Après accompagnement, l’utilisateur retrouve ses notes et reprend confiance dans l’app.

### Journey Requirements Summary

- Capture mobile rapide avec champs obligatoires clairs et options utiles non bloquantes.
- Taxonomie de tags simple, cohérente et évolutive.
- Recherche multi-critères tolérante avec possibilité d’élargir progressivement.
- Édition facile des entrées pour corriger et améliorer la qualité future.
- Aide intégrée pour bien saisir et bien rechercher.
- Mesures produit minimales pour suivre vitesse de récupération et points de friction.
- Capacité de support à diagnostiquer les échecs de récupération.

## Domain-Specific Requirements

### Compliance & Regulatory

- Aucune contrainte réglementaire lourde identifiée pour la V1.
- Si compte/synchronisation cloud sont activés plus tard : consentement explicite, suppression des données, transparence sur stockage et usage.
- Respect des politiques iOS/Android stores à intégrer dans le cadrage de release.

### Technical Constraints

- Priorité absolue à la fiabilité des notes (pas de perte de données).
- Capture rapide en conditions mobiles réelles, y compris réseau variable.
- Recherche fluide même avec un volume important de notes.

### Integration Requirements

- V1 sans dépendance forte à des APIs audio tierces.
- Fonctionnalités d’écoute/looping avancées traitées post-V1 après validation technique et légale.

### Risk Mitigations

- Risque de perception "simple app de notes" -> onboarding orienté valeur de récupération rapide.
- Risque de fatigue de tagging -> taxonomie courte et presets.
- Risque de recherche peu pertinente -> filtres progressifs, fallback texte, amélioration continue de taxonomie.

## Mobile App Specific Requirements

### Project-Type Overview

Le produit est une application cross-platform iOS/Android centree sur la capture et la récupération rapide d’idées musicales. La V1 privilegie la simplicite d’usage, la vitesse de saisie, et la fiabilite des recherches en mobilité.

### Technical Architecture Considerations

- Approche de développement: cross-platform (base applicative commune iOS/Android).
- Mode hors ligne: capture et recherche disponibles sans réseau.
- Synchronisation: synchronisation différée quand le réseau revient.
- Notifications push: hors périmètre V1 (post-MVP).
- Conformité stores: V1 sans intégrations audio tierces sensibles.

### Platform Requirements

- Support iOS et Android avec parité fonctionnelle sur le cœur de la V1.
- Interface mobile optimisée pour saisie rapide en contexte réel (déplacement, écoute, studio).

### Device Permissions & Input Handling

- Saisie texte via clavier natif.
- Dictée vocale via fonctions natives de l’OS dans les champs texte (pas de moteur vocal custom en V1).
- Partage natif OS hors V1.

### Data Capture Model (V1)

- Contrat de reference implementation: `_bmad-output/planning-artifacts/implementation-contract-v1-capture.md`
- Champs obligatoires (ordre): artist, album, track, genre, timecode, event.
- Champs optionnels (ordre): track number, duration, tempo (BPM), label, year, grouping (Compilation/Mix), comments.
- Champ texte principal d’analyse: `event`, distinct de `comments`.
- Timecode et tags musicaux comme piliers de récupération.

### Advanced Capture Considerations (Post-V1 / V1.1 candidate)

- Dictée vocale en phrase unique avec extraction automatique des champs structurés.
- Fonctionnalité à forte valeur pour la promesse "saisir vite", à valider en faisabilité et qualité avant intégration.

### Implémentation Considerations

- Priorité à la robustesse des flux de base (capture, édition, recherche) avant fonctions assistées.
- Prévoir un formulaire rapide malgré la richesse des métadonnées (priorité champs essentiels, optionnels discrets).
- Préparer le modèle de données pour accueillir plus tard l’auto-structuration vocale sans rupture.

## Project Scoping & Phased Development

### MVP Strategy & Philosophy

**MVP Approach:** problem-solving MVP  
**Resource Requirements:** pilotage produit léger, développement cross-platform, UX/UI pragmatique, validation qualité continue.

### MVP Feature Set (Phase 1)

**Core User Journeys Supported:**
- Capture rapide d’une idée en mobilité.
- Récupération en session de 4-5 idées pertinentes en moins d’une minute.
- Correction d’une note/tag pour améliorer les recherches futures.

**Must-Have Capabilities:**
- App mobile cross-platform iOS/Android.
- Création/édition/suppression de notes.
- Champs obligatoires et optionnels définis dans le modèle de capture V1.
- Champ `description` pour analyse musicale + `commentaires` pour notes annexes.
- Timecode + tags musicaux.
- Recherche multi-critères (tags, texte, métadonnées).
- Capture et recherche utilisables hors ligne.
- Stockage local fiable (pas de perte de données).

### Post-MVP Features

**Phase 2 (Post-MVP):**
- Synchronisation cloud et compte utilisateur.
- Optimisation de taxonomie et presets de saisie/recherche.
- Export de base (CSV) et premiers indicateurs analytics.

**Phase 3 (Expansion):**
- Écoute d’extrait et boucle propre type DAW.
- Partage de notes (entrée unique, sous-ensemble, collection).
- Exports étendus (Excel/Google Sheets).
- Capture vocale avancée en phrase unique avec pré-remplissage auto.

### Risk Mitigation Strategy

**Technical Risks:** garder V1 local-first pour réduire la complexité initiale; repousser intégrations audio avancées.  
**Market Risks:** contrer l’effet "simple app de notes" avec un onboarding orienté récupération rapide et usage en session.  
**Resource Risks:** gel strict du périmètre MVP; toute fonctionnalité non critique est déplacée en phase 2+.

## Functional Requirements

### Gestion des notes d’inspiration

- FR1: Producteur peut créer une note d’inspiration musicale.
- FR2: Producteur peut modifier une note existante.
- FR3: Producteur peut supprimer une note.
- FR4: Producteur peut renseigner les champs obligatoires d’une note (artist, album, track, genre, timecode, event).
- FR5: Producteur peut renseigner des champs optionnels (track number, duration, tempo, label, year, grouping, comments).
- FR6: Producteur peut saisir une `description` détaillée distincte de `commentaires`.
- FR7: Producteur peut associer un ou plusieurs timecodes à une note.
- FR8: Producteur peut associer des tags musicaux à une note.

### Recherche et récupération d’idées

- FR9: Producteur peut rechercher des notes par texte libre.
- FR10: Producteur peut filtrer les notes par tags.
- FR11: Producteur peut filtrer les notes par métadonnées.
- FR12: Producteur peut combiner plusieurs critères de recherche.
- FR13: Producteur peut élargir ou réduire progressivement ses filtres.
- FR14: Producteur peut consulter une liste de résultats correspondant à ses critères.
- FR15: Producteur peut ouvrir une note depuis les résultats pour l’exploiter en session.

### Taxonomie et qualité des données

- FR16: Producteur peut ajouter, retirer et ajuster des tags sur une note.
- FR17: Producteur peut corriger les métadonnées d’une note après création.
- FR18: Système peut garantir la présence des champs obligatoires lors de l’enregistrement.
- FR19: Admin/Ops peut maintenir la taxonomie de tags (ajout, fusion, clarification).
- FR20: Admin/Ops peut appliquer des changements de taxonomie sans rendre les notes inutilisables.

### Expérience mobile cross-platform

- FR21: Producteur peut utiliser les mêmes capacités cœur sur iOS et Android.
- FR22: Producteur peut saisir une note via clavier natif.
- FR23: Producteur peut utiliser la dictée vocale native de l’OS dans les champs texte.
- FR24: Système peut fonctionner hors ligne pour la capture et la recherche locale.
- FR25: Système peut conserver les notes localement sur l’appareil.

### Exploitation et support

- FR26: Support peut guider un utilisateur pour diagnostiquer un échec de récupération d’idées.
- FR27: Support peut s’appuyer sur les données de note/recherche pour orienter les corrections utilisateur.
- FR28: Produit peut mesurer l’usage des capacités clés (capture, recherche, réutilisation).
- FR29: Produit peut mesurer le temps de récupération d’une idée pertinente.
- FR30: Produit peut mesurer la réutilisation des notes en session.

### Capacités post-MVP (référencées pour alignement roadmap)

- FR31: Producteur peut exporter ses notes dans des formats tabulaires.
- FR32: Producteur peut partager une note, un sous-ensemble filtré, ou une collection complète.
- FR33: Producteur peut accéder à des fonctions avancées d’écoute d’extrait et de boucle.
- FR34: Producteur peut utiliser une capture vocale avancée en phrase unique avec pré-remplissage structuré.

## Non-Functional Requirements

### Performance

- NFR1: Les actions de recherche (filtre/texte) renvoient un résultat exploitable en moins de 2 secondes dans des conditions normales d’usage mobile.
- NFR2: L’ouverture d’une note depuis la liste de résultats se fait en moins de 1 seconde en local.
- NFR3: La création et l’enregistrement d’une note locale sont confirmés en moins de 2 secondes.
- NFR4: L’application reste utilisable hors ligne pour capture et recherche sans blocage réseau.

### Security

- NFR5: Les données de notes stockées sur l’appareil sont protégées par les mécanismes de sécurité natifs du système d’exploitation.
- NFR6: Si synchronisation cloud activée plus tard, les données sont chiffrées en transit et au repos.
- NFR7: L’utilisateur peut supprimer ses données locales depuis l’application.
- NFR8: Les accès aux données utilisateur suivent le principe du moindre privilège (aucune permission non nécessaire au scope V1).

### Scalability

- NFR9: Le modèle de données supporte une croissance progressive du volume de notes sans perte de fonctionnalité.
- NFR10: Les performances de recherche restent stables avec une augmentation significative du volume (objectif de dégradation limitée).
- NFR11: L’architecture V1 prépare l’ajout futur de synchronisation cloud sans refonte complète des données existantes.

### Accessibility

- NFR12: L’interface respecte les standards d’accessibilité mobile de base (taille lisible, contrastes suffisants, navigation claire).
- NFR13: Les éléments interactifs principaux (capture, recherche, filtres, ouverture note) restent utilisables avec les fonctions d’accessibilité natives.
- NFR14: Les retours d’état importants (sauvegarde, erreur, aucun résultat) sont explicitement communiqués à l’utilisateur.

### Integration

- NFR15: La V1 ne dépend d’aucune API audio tierce critique pour ses fonctions cœur.
- NFR16: Les intégrations futures (sync, export, audio avancé) sont découplées du cœur capture/recherche pour limiter l’impact en cas d’échec d’intégration.
- NFR17: Les exports futurs doivent préserver les champs structurés principaux (obligatoires, optionnels, tags, timecode).
