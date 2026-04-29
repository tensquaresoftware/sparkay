# Vue d'ensemble du projet et de la méthode BMad (version courte)

**Projet:** Sparkae (nom de travail)  
**Auteur:** Guillaume + agents IA BMad  
**Date:** 2026-04-22

---

## 1) Pourquoi ce flow, dans cet ordre ?

L'ordre suivi n'est pas arbitraire. Il reproduit la logique d'une équipe produit/tech professionnelle:

1. **Comprendre le problème et la valeur** avant d'écrire des specs.
2. **Formaliser les besoins** avant de parler implémentation.
3. **Découper en travail exécutable** (epics/stories) avant de coder.
4. **Définir l'expérience utilisateur** avant de figer les choix techniques d'interface.
5. **Vérifier la maturité** avant de lancer le dev.
6. **Planifier les sprints** pour réduire le risque et garder de la clarté.

En clair: on a commencé par le "pourquoi", puis le "quoi", puis le "comment", et seulement ensuite le "on code dans quel ordre".

---

## 2) Ce qui a été produit jusqu'ici (artefacts)

### A. Cadrage produit

- `product-brief-Sparkae.md`
- `product-brief-Sparkae-distillate.md`

Rôle: transformer une idée brute en proposition de valeur claire (problème, cible, scope MVP, vision post-MVP).

### B. Exigences projet

- `prd.md`

Rôle: formaliser les exigences fonctionnelles et non fonctionnelles (FR/NFR) pour éviter les interprétations floues pendant le dev.

### C. Découpage implémentation

- `epics.md`

Rôle: transformer le PRD en epics, stories, critères d'acceptation, puis en plan Sprint 1/2/3 "prêt à coder".

### D. Conception UX

- `ux-design-specification.md`
- `ui-color-preview.html`

Rôle: définir la logique d'usage, la navigation, le système visuel, les wireflows, et le backlog UX exécutable.

### E. Contrôle de maturité

- `implementation-readiness-report-2026-04-22.md`

Rôle: vérifier si les prérequis sont suffisants avant implémentation (garde-fou qualité).

---

## 3) Flow et logique étape par étape

## Étape 1 - Idée brute -> Product Brief

**Pourquoi commencer ici ?**  
Parce qu'un projet rate souvent quand on code trop tôt sans alignement sur la valeur attendue.

**Ce qui a été décidé:**  
- cible principale: producteurs de musique, usage mobile réel, besoin "anti-page blanche";  
- coeur V1: capturer des EMI puis retrouver vite des idées;  
- contraintes: iOS/Android, offline-first, langage simple.

**Impact:** base commune pour toutes les étapes suivantes.

## Étape 2 - Product Brief -> PRD

**Pourquoi ensuite le PRD ?**  
Le brief donne la direction, le PRD donne le contrat de livraison (ce que le produit doit faire, précisément).

**Ce qui a été ajouté:**  
- FR/NFR détaillés;  
- exigences mobile et offline;  
- logique de recherche (OU implicite, `+`, `-`, casse/accents).

**Impact:** réduction forte des ambiguïtés côté build.

## Étape 3 - PRD -> Epics et Stories

**Pourquoi cette étape avant UX détaillée ?**  
Pour rendre le travail estimable et livrable par incréments.

**Ce qui a été produit:**  
- 4 epics globaux;  
- stories avec AC;  
- puis stories "dev-ready" V1.1 à V1.10;  
- plan de priorisation S1/S2/S3.

**Impact:** un backlog actionnable, pas juste un document de vision.

## Étape 4 - UX Design Specification

**Pourquoi en parallèle du backlog ?**  
Parce que l'UX ici est centrale: la valeur du produit dépend de la rapidité et de la clarté d'usage.

**Ce qui a été fixé:**  
- direction UX choisie: **C - Hub Équilibre**;  
- architecture d'information (Accueil/Capture/Recherche/Paramètres);  
- wireflow textuel V1;  
- fondation visuelle et thèmes Light/Dark;  
- backlog UX ticketisé.

**Impact:** diminution du risque de rework front.

## Étape 5 - Readiness et plan d'exécution

**Pourquoi vérifier avant de lancer le dev ?**  
Pour éviter l'illusion "on est prêt" alors qu'il manque des pièces critiques.

**Ce qui a été fait:**  
- rapport de readiness;  
- comblement progressif des manques;  
- plans opérationnels Sprint 1, puis Sprint 2, puis Sprint 3;  
- tickets détaillés avec DoD/tests/risques.

**Impact:** passage d'une idée à un plan de livraison concret.

---

## 4) "Qui fait quoi" dans une équipe logicielle (version simple)

Cette section répond à ta question centrale: comprendre les acteurs et leurs interactions.

- **Product Manager (PM)**  
  Porte la vision, priorise la valeur, arbitre le scope.

- **Business Analyst / Analyste besoins**  
  Clarifie les besoins métier, transforme l'intuition utilisateur en exigences compréhensibles.

- **Architecte**  
  Définit les choix de structure technique (données, perf, évolutivité, contraintes).

- **UX Designer**  
  Conçoit l'expérience: parcours, écrans, interactions, clarté, accessibilité.

- **Développeur**  
  Transforme stories/specs en fonctionnalités réelles dans le code.

- **QA / Test**  
  Vérifie le comportement attendu, chasse les régressions, fiabilise la livraison.

- **Ops / Support / Product Ops**  
  Observe l'usage réel, remonte incidents/frictions, alimente les itérations.

### Comment les agents BMad reproduisent ces rôles

BMad simule ces fonctions via des workflows/agents spécialisés:
- brief/PRD/epics/UX/readiness = "chaîne de conception produit",
- quick-dev/story tickets = "chaîne d'exécution dev",
- checks et gates = "chaîne qualité".

L'intérêt pédagogique est fort: tu vois explicitement les passages de relais entre rôles, comme dans une vraie équipe.

---

## 5) Ce que tu as appris (et pourquoi c'est important)

Tu es passé d'une logique "vibe-coding à vue" à une logique "système":

- vision produit claire,
- exigences explicites,
- découpage incrémental,
- critères de qualité mesurables,
- plan de livraison par sprint.

C'est exactement ce qui permet de scaler vers un projet plus ambitieux sans se perdre.

---

## 6) Prochaines étapes recommandées (avant coder)

1. **Nommer le projet** (mini brainstorming dédié, 30-45 min).  
2. **Générer l'architecture technique V1** (document architecture manquant/pending).  
3. **Relancer le check de readiness final** après architecture.  
4. **Lancer implémentation Sprint 1** (tickets V1.1 -> V1.4 déjà prêts).  
5. **Tenir une discipline simple:** 1 story à la fois, tests minimum, validation iOS+Android continue.

---

## 7) Lexique des termes techniques (version pédagogique)

- **Product Brief** : document court de cadrage produit. Il répond à "pour qui, pourquoi, quelle valeur, quel périmètre initial".
- **PRD (Product Requirements Document)** : document d’exigences. Il précise ce que le produit doit faire (fonctionnel) et sous quelles contraintes (non fonctionnel).
- **Epic** : grand bloc de valeur (macro-objectif) qui regroupe plusieurs stories liées.
- **Story (User Story)** : unité de travail orientée utilisateur, assez petite pour être développée/testée.
- **AC (Acceptance Criteria)** : critères d’acceptation. Conditions précises qui définissent quand une story est considérée "correctement réalisée".
- **Backlog** : liste priorisée de travail à faire (stories/tickets), maintenue dans le temps.
- **Sprint** : période courte de production (souvent 1 à 2 semaines) avec un objectif de livraison clair.
- **DoD (Definition of Done)** : définition de "fini". Checklist qualité minimale pour valider une story.
- **MVP (Minimum Viable Product)** : première version utile, volontairement limitée, pour livrer vite de la valeur et apprendre.
- **NFR (Non-Functional Requirements)** : exigences non fonctionnelles (performance, robustesse, accessibilité, sécurité, etc.).
- **Readiness Check** : contrôle de maturité avant dev. Vérifie si les artefacts sont suffisants pour coder sans flou.
- **Wireflow textuel** : description pas à pas des écrans et transitions (sans maquette graphique détaillée).
- **Information Architecture (IA)** : organisation des écrans, contenus et chemins de navigation.
- **Design System** : règles et composants visuels réutilisables (couleurs, typographie, boutons, espacements, etc.).
- **Themeable System** : design system prévu pour plusieurs thèmes (ici Light/Dark) sans refaire toute l’interface.
- **Rework front** : reprise/réécriture de l’interface après coup, souvent causée par des specs UX incomplètes.
- **Offline-first** : principe où l’app reste utile sans réseau, avec stockage local et comportement robuste hors ligne.
- **Cross-platform** : développement d’une app qui fonctionne sur plusieurs OS (ici iOS et Android) avec un socle commun.
- **Flow utilisateur** : enchaînement d’actions principal (ex: Accueil -> Capture -> Save -> Feedback).
- **Placeholder** : écran/composant provisoire, utilisé pour avancer la structure avant le contenu final.
- **Gate (qualité/release gate)** : point de passage obligatoire avant de continuer ou livrer (ex: tests critiques passés).
- **Smoke tests** : tests rapides pour vérifier que les fonctions vitales ne sont pas cassées.
- **Régression** : bug introduit dans une fonction qui marchait avant.
- **Parité iOS/Android** : même capacité fonctionnelle sur les deux plateformes, malgré de petites différences visuelles natives.

---

## 8) Résumé ultra-court

Tu as déjà fait le plus dur: transformer une idée vague en système de delivery concret.  
Il reste maintenant à ajouter la couche architecture, valider la readiness finale, puis exécuter les sprints dans l'ordre prévu.

