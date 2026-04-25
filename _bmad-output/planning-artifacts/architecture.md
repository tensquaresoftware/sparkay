---
stepsCompleted:
  - 1
  - 2
inputDocuments:
  - "_bmad-output/planning-artifacts/prd.md"
  - "_bmad-output/planning-artifacts/product-brief-RenameThisProject.md"
  - "_bmad-output/planning-artifacts/product-brief-RenameThisProject-distillate.md"
  - "_bmad-output/planning-artifacts/ux-design-specification.md"
  - "docs/inputs/description-rapide.md"
  - "docs/inputs/cursorrules-projet-matrix-control.md"
workflowType: "architecture"
project_name: "Sparkae"
user_name: "Guillaume"
date: "2026-04-25"
---

# Architecture Decision Document

_This document builds collaboratively through step-by-step discovery. Sections are appended as we work through each architectural decision together._

## Project Context Analysis

### Requirements Overview

**Functional Requirements (synthèse architecturale)**  
Le cœur fonctionnel est très clair et concentré :

- **Capture structurée de notes EMI** (création, édition, suppression, champs obligatoires + optionnels, tags, timecodes).
- **Récupération rapide d’idées** via recherche texte + filtres + combinaison de critères.
- **Parité iOS/Android** sur les fonctions cœur.
- **Mode offline-first** : capture + recherche locales sans dépendance réseau.
- **Évolutivité post-MVP** prévue (export, partage, audio avancé, capture vocale structurée).

Implication architecture : il faut une base locale solide (modèle de données + indexation recherche), une couche métier propre, et une séparation stricte entre cœur V1 et extensions futures.

**Non-Functional Requirements (structurants)**

- **Performance** : recherche < 2s, ouverture note < 1s, save < 2s.
- **Robustesse offline** : aucune perte de données, usage possible hors ligne.
- **Sécurité locale** : protection des données via mécanismes OS.
- **Accessibilité** : lisibilité, feedback explicites, interactions claires.
- **Scalabilité locale** : croissance du volume de notes sans dégradation forte.
- **Découplage des intégrations futures** : sync/export/audio non bloquants pour le cœur.

Implication architecture : besoin d’une architecture modulaire avec un domaine stable, un stockage local indexé, et des frontières nettes (ports/adapters) pour les futures intégrations.

**Scale & Complexity**

- Domaine principal : **application mobile de productivité créative**.
- Complexité globale : **moyenne** (métier simple, mais exigences UX/perf/offline exigeantes).
- Estimation composants architecture : **8-10 composants majeurs** (UI navigation, formulaires, recherche, domaine EMI, stockage local, indexation, settings, observabilité).

- Primary domain: mobile_app (offline-first, local search centric)
- Complexity level: medium
- Estimated architectural components: 8-10

### Technical Constraints & Dependencies

- Priorité absolue à la **fiabilité locale** (pas de perte de notes).
- Expérience **cross-platform iOS/Android** avec cohérence comportementale.
- Dépendance minimale à des services externes en V1.
- Recherche avec logique explicite (`OU`, `+`, `-`, accents/casse) à implémenter proprement côté local.
- Nommage et conventions qualité : le document `cursorrules-projet-matrix-control.md` apporte une exigence forte de clarté, modularité et maintenabilité (utile pour garder une base propre dès V1).

### Cross-Cutting Concerns Identified

- **Offline-first & synchronisation future** (stratégie de persistance dès la conception).
- **Validation de données** (obligatoires, formats, cohérence tags/timecode).
- **Performance de recherche** (indexation locale + normalisation texte).
- **UX feedback states** (succès, erreur, aucun résultat, hors ligne).
- **Accessibilité de base** (contraste, lisibilité, cibles tactiles).
- **Traçabilité produit** (mesures d’usage capture/recherche/réutilisation).
- **Évolutivité** (ajout futur de features sans casser le cœur).
