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
inputDocuments:
  - "_bmad-output/planning-artifacts/prd.md"
  - "_bmad-output/planning-artifacts/product-brief-RenameThisProject.md"
  - "_bmad-output/planning-artifacts/product-brief-RenameThisProject-distillate.md"
  - "_bmad-output/planning-artifacts/ux-design-specification.md"
  - "docs/inputs/description-rapide.md"
  - "docs/inputs/cursorrules-projet-matrix-control.md"
workflowType: "architecture"
lastStep: 8
status: "complete"
completedAt: "2026-04-25"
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

## Starter Template Evaluation

### Primary Technology Domain

Application mobile cross-platform offline-first, centrée sur persistance locale + recherche locale performante.

### Starter Options Considered

- **Expo (React Native + TypeScript)** : excellent compromis simplicité/vitesse/maintenabilité pour MVP.
- **React Native CLI (bare)** : plus de contrôle natif, mais setup plus lourd sans bénéfice immédiat pour V1.
- **Flutter** : option solide, mais non alignée avec la trajectoire actuelle du projet et des artefacts déjà produits.

### Selected Starter: Expo (React Native + TypeScript)

**Rationale for Selection:**
- Démarrage rapide et propre pour S1.
- Écosystème mature pour navigation, stockage local, formulaires, tests.
- Bonne cohérence iOS/Android avec faible friction d’itération.
- Compatible avec une architecture modulaire (domain/data/ui) et évolutions futures.

**Initialization Command:**

```bash
npx create-expo-app@latest sparkae --template default@sdk-55
```

**Architectural Decisions Provided by Starter:**

**Language & Runtime:**
- TypeScript + React Native.

**Styling Solution:**
- StyleSheet React Native de base, extensible vers design tokens.

**Build Tooling:**
- Toolchain Expo (dev server, builds iOS/Android, configuration unifiée).

**Testing Framework:**
- Base à compléter ensuite avec Jest + React Native Testing Library (story dédiée).

**Code Organization:**
- Base standard Expo, à structurer ensuite en couches : `app`, `features`, `domain`, `data`, `shared`.

**Development Experience:**
- Reload rapide, debugging efficace, packaging simplifié.

**Note:** l’initialisation du projet via cette commande devient la première tâche technique d’implémentation.

## Core Architectural Decisions

### Decision Priority Analysis

**Critical Decisions (blocants implémentation)**
- Stack mobile : **Expo + React Native + TypeScript** (déjà acté).
- Persistance locale : **SQLite via `expo-sqlite`** (offline-first robuste).
- Moteur de recherche : **index local normalisé** (casse/accents + opérateurs `OU`, `+`, `-`).
- Architecture applicative : **modulaire par couches** (`features/domain/data/shared`).
- Gestion d’état UI : **Zustand v5** (léger, lisible, adapté MVP).

**Important Decisions (structurent l’architecture)**
- Validation des entrées : schémas stricts côté domaine (obligatoires + formats).
- Synchronisation future : ports/adapters prévus, mais non activés V1.
- Observabilité produit : événements locaux minimum (capture/recherche/réutilisation).
- CI/CD : pipeline simple lint/test/build dès Sprint 1.

**Deferred Decisions (post-MVP)**
- Authentification utilisateur (V1 local-first sans compte obligatoire).
- API distante de sync et partage.
- Audio avancé (extraits/looping) et export avancé.
- Sécurité cloud complète (chiffrement transit/repos) quand backend activé.

### Data Architecture

- **Storage principal** : SQLite local (`expo-sqlite`, série SDK 55).
- **Modèle central** : `InspirationNote` + `Tags` + `Timecodes` + métadonnées.
- **Indexation** : colonnes normalisées (`lowercase`, sans accents) pour recherche rapide.
- **Migrations** : versionnement du schéma dès V1 (migrations incrémentales).
- **Cache** : pas de couche cache complexe en V1 (SQLite = source de vérité locale).

### Authentication & Security

- **V1** : pas d’auth obligatoire (usage local).
- **Protection locale** : mécanismes OS + minimisation des permissions.
- **Sécurité réseau** : reportée à l’activation sync/cloud.
- **Principe** : moindre privilège, aucune permission non nécessaire.

### API & Communication Patterns

- **V1** : pas d’API backend critique.
- **Contrat interne** : repository interfaces + services de domaine.
- **Gestion erreurs** : erreurs métier explicites + messages UX actionnables.
- **Évolutivité** : ports de sync préparés mais désactivés.

### Frontend Architecture

- **Navigation** : onglets racine + piles internes (aligné UX “Hub Équilibre”).
- **State management** : Zustand (état UI/session/recherche).
- **Data access** : services de domaine + repositories.
- **Formulaires** : structure capture obligatoire/optionnel alignée UX.
- **Feedback states** : succès/erreur/aucun résultat/hors ligne obligatoires.

### Infrastructure & Deployment

- **Build** : Expo/EAS (iOS + Android).
- **Qualité** : ESLint + Prettier + tests unitaires ciblés.
- **Repo** : Git/GitHub en place.
- **Release gate** : validation S1/S2/S3 + check readiness final avant store.

### Decision Impact Analysis

**Implementation Sequence (recommandée)**
1. Bootstrap Expo + structure modulaire.
2. Couche data SQLite + migrations + repositories.
3. Domaine EMI + validation.
4. UI Capture/Recherche/Detail + navigation.
5. Recherche opérateurs + filtres + états UX.
6. Instrumentation métriques + durcissement qualité.

**Cross-Component Dependencies**
- Recherche dépend directement de la qualité du modèle + indexation.
- UX fluide dépend de la séparation UI/domaine/data.
- Futures features (sync/export/audio) dépendront des ports/adapters posés dès V1.

## Implementation Patterns & Consistency Rules

### Pattern Categories Defined

**Critical Conflict Points Identified:** 5  
(nommage, structure, formats, communication, processus)

### Naming Patterns

**Database Naming Conventions**
- Tables: `snake_case` pluriel (`inspiration_notes`, `note_tags`).
- Colonnes: `snake_case` (`created_at`, `normalized_text`).
- Clés primaires: `id` (UUID ou string id stable).
- Clés externes: `<entity>_id` (`note_id`, `tag_id`).
- Index: `idx_<table>_<field>` (`idx_inspiration_notes_created_at`).

**API/Internal Contract Naming**
- Couches domain/data en `camelCase` côté TypeScript.
- Mappers explicites DB <-> Domain (pas de mélange implicite).
- Éviter les abréviations opaques.

**Code Naming Conventions**
- Fichiers TS/TSX: `kebab-case` (`capture-screen.tsx`, `note-repository.ts`).
- Composants React: `PascalCase` (`CaptureScreen`, `SearchResultsList`).
- Fonctions/variables: `camelCase`.
- Constantes globales: `UPPER_SNAKE_CASE`.
- Types/Interfaces: `PascalCase`.

### Structure Patterns

**Project Organization**
- `src/app` : bootstrap app, navigation racine.
- `src/features/<feature>` : écrans + logique UI feature.
- `src/domain` : entités, règles métier, cas d’usage.
- `src/data` : repositories, SQLite, mappers, migrations.
- `src/shared` : utilitaires, composants communs, design tokens.
- `src/test` : helpers de test globaux.

**File Structure Patterns**
- Co-location par feature (UI + hook + view model léger).
- Tests co-localisés (`*.test.ts[x]`) pour lisibilité.
- Pas de logique SQL dans UI.
- Pas d’accès direct DB depuis composants.

### Format Patterns

**API/Repository Response Formats**
- Résultats de couche data via objet discriminé :
  - `{ ok: true, value }`
  - `{ ok: false, error }`
- Erreurs typées (`code`, `message`, `details?`).

**Data Exchange Formats**
- Dates stockées en UTC ISO8601.
- Timecode stocké en format canonique (ex. secondes entières + affichage formaté).
- Champs de recherche normalisés (sans accents/minuscules) séparés des champs d’affichage.

### Communication Patterns

**Event System Patterns**
- Convention événement: `domain.entity.action` (ex: `note.capture.saved`).
- Payload minimal, stable, versionnable.
- Pas d’événements “god object”.

**State Management Patterns**
- Zustand pour état UI/session.
- Données métier persistées via repositories.
- Une source de vérité par type de donnée.
- Actions nommées verbe + objet (`setSearchQuery`, `applyFilters`, `clearFilters`).

### Process Patterns

**Error Handling Patterns**
- Trois niveaux:
  1. Erreur technique (log interne),
  2. Erreur métier (code explicite),
  3. Message utilisateur (simple/actionnable).
- Aucun `catch` silencieux.

**Loading State Patterns**
- États minimum standardisés:
  - `idle`, `loading`, `success`, `empty`, `error`.
- Gestion locale par écran + indicateurs globaux limités.
- Timeout UX pour éviter écrans bloqués sans feedback.

### Enforcement Guidelines

**All AI Agents MUST**
- Respecter strictement le découpage `app/features/domain/data/shared`.
- Passer par repositories pour toute lecture/écriture.
- Appliquer conventions de nommage définies ci-dessus.
- Ajouter tests unitaires sur règles métier critiques.
- Préserver compatibilité iOS/Android sur comportements cœur.

**Pattern Enforcement**
- PR checklist dédiée “architecture patterns”.
- Refus des contributions qui contournent repositories/domain.
- Violations consignées puis corrigées avant merge.

### Pattern Examples

**Good Examples**
- `capture-screen.tsx` appelle `saveInspirationNoteUseCase`.
- Use case appelle `inspirationNoteRepository.save(note)`.
- Repository mappe Domain -> SQLite row.

**Anti-Patterns**
- Écran qui exécute une requête SQL directement.
- Nommage mixte incohérent (`noteId` dans DB, `note_id` dans domain sans mapper).
- Gestion erreur “toast générique” sans code ni action.

## Project Structure & Boundaries

### Complete Project Directory Structure

```text
sparkae/
├── README.md
├── package.json
├── tsconfig.json
├── app.json
├── babel.config.js
├── .gitignore
├── .env.example
├── .github/
│   └── workflows/
│       ├── ci.yml
│       └── quality.yml
├── docs/
│   ├── architecture/
│   │   └── ADR-001-core-decisions.md
│   └── inputs/
│       ├── description-rapide.md
│       └── cursorrules-projet-matrix-control.md
├── src/
│   ├── app/
│   │   ├── App.tsx
│   │   ├── navigation/
│   │   │   ├── root-navigator.tsx
│   │   │   ├── tabs-navigator.tsx
│   │   │   └── route-types.ts
│   │   └── providers/
│   │       ├── query-client-provider.tsx
│   │       └── theme-provider.tsx
│   ├── features/
│   │   ├── home/
│   │   │   ├── screens/home-screen.tsx
│   │   │   ├── components/recent-notes-list.tsx
│   │   │   └── hooks/use-home-view-model.ts
│   │   ├── capture/
│   │   │   ├── screens/capture-screen.tsx
│   │   │   ├── components/capture-form.tsx
│   │   │   ├── hooks/use-capture-form.ts
│   │   │   └── validation/capture-schema.ts
│   │   ├── search/
│   │   │   ├── screens/search-screen.tsx
│   │   │   ├── components/search-bar.tsx
│   │   │   ├── components/filters-bar.tsx
│   │   │   ├── components/results-list.tsx
│   │   │   ├── hooks/use-search.ts
│   │   │   └── services/query-parser.ts
│   │   ├── note-detail/
│   │   │   ├── screens/note-detail-screen.tsx
│   │   │   ├── components/note-fields.tsx
│   │   │   └── hooks/use-note-detail.ts
│   │   └── settings/
│   │       ├── screens/settings-screen.tsx
│   │       ├── components/theme-switch.tsx
│   │       └── components/search-help-card.tsx
│   ├── domain/
│   │   ├── entities/
│   │   │   ├── inspiration-note.ts
│   │   │   ├── note-tag.ts
│   │   │   └── note-timecode.ts
│   │   ├── value-objects/
│   │   │   ├── note-id.ts
│   │   │   ├── normalized-text.ts
│   │   │   └── timecode.ts
│   │   ├── repositories/
│   │   │   └── inspiration-note-repository.ts
│   │   ├── use-cases/
│   │   │   ├── create-note-use-case.ts
│   │   │   ├── update-note-use-case.ts
│   │   │   ├── delete-note-use-case.ts
│   │   │   ├── search-notes-use-case.ts
│   │   │   └── get-recent-notes-use-case.ts
│   │   ├── services/
│   │   │   ├── search-normalizer.ts
│   │   │   └── search-matching-service.ts
│   │   └── errors/
│   │       ├── domain-error.ts
│   │       └── validation-error.ts
│   ├── data/
│   │   ├── db/
│   │   │   ├── sqlite-client.ts
│   │   │   ├── migrations/
│   │   │   │   ├── 001_create_notes.sql
│   │   │   │   ├── 002_create_tags.sql
│   │   │   │   └── 003_create_search_indexes.sql
│   │   │   └── migration-runner.ts
│   │   ├── mappers/
│   │   │   ├── note-row-to-domain.ts
│   │   │   └── domain-to-note-row.ts
│   │   ├── repositories/
│   │   │   └── sqlite-inspiration-note-repository.ts
│   │   └── telemetry/
│   │       └── local-metrics-tracker.ts
│   ├── shared/
│   │   ├── ui/
│   │   │   ├── components/
│   │   │   │   ├── app-button.tsx
│   │   │   │   ├── app-input.tsx
│   │   │   │   ├── app-empty-state.tsx
│   │   │   │   └── app-feedback-banner.tsx
│   │   │   └── theme/
│   │   │       ├── tokens.ts
│   │   │       ├── light-theme.ts
│   │   │       └── dark-theme.ts
│   │   ├── utils/
│   │   │   ├── text-normalization.ts
│   │   │   ├── date-format.ts
│   │   │   └── timecode-format.ts
│   │   ├── constants/
│   │   │   ├── app-routes.ts
│   │   │   ├── storage-keys.ts
│   │   │   └── query-operators.ts
│   │   └── types/
│   │       ├── result.ts
│   │       └── async-state.ts
│   └── test/
│       ├── fixtures/
│       │   └── notes-fixtures.ts
│       ├── helpers/
│       │   ├── test-db.ts
│       │   └── render-with-providers.tsx
│       └── integration/
│           └── search-flow.integration.test.ts
├── __tests__/
│   ├── domain/
│   │   ├── create-note-use-case.test.ts
│   │   └── search-matching-service.test.ts
│   ├── data/
│   │   └── sqlite-inspiration-note-repository.test.ts
│   └── features/
│       └── capture-screen.test.tsx
└── _bmad-output/
    └── planning-artifacts/
        └── architecture.md
```

### Architectural Boundaries

**API Boundaries (V1)**
- Pas d’API backend externe obligatoire.
- Front/UI ne parle jamais directement SQL.
- Domaine ne dépend pas d’Expo ni de React.

**Component Boundaries**
- `features/*` = orchestration UI locale.
- `domain/*` = logique métier pure.
- `data/*` = persistance et mapping.
- `shared/*` = réutilisable, sans logique métier spécifique.

**Service Boundaries**
- Use cases du domaine appellent uniquement des interfaces repository.
- Implémentations concrètes en `data/repositories/*`.

**Data Boundaries**
- Source de vérité V1 : SQLite local.
- Normalisation texte pour recherche stockée séparément du texte affiché.
- Migrations versionnées et idempotentes.

### Requirements to Structure Mapping

**Epic/Feature Mapping**
- Epic capture -> `features/capture`, `domain/use-cases/create|update|delete`, `data/repositories`.
- Epic recherche -> `features/search`, `domain/services/search-*`, `data/db/indexes`.
- Epic qualité données -> `domain/errors`, `data/mappers`, `telemetry`.
- Epic post-MVP -> dossiers extensibles (`data/sync`, `features/export-share`) à créer plus tard.

**Cross-Cutting Concerns**
- Offline/online state -> `shared/types/async-state`, `features/*` feedback.
- Accessibilité UI -> `shared/ui/components` conventions.
- Instrumentation -> `data/telemetry/local-metrics-tracker.ts`.

### Integration Points

**Internal Communication**
- UI -> use case -> repository interface -> impl data.
- Events UI standardisés (`domain.entity.action`) pour telemetry.

**External Integrations**
- Aucune dépendance critique externe en V1.
- Préparation future sync dans couche `data` sans impacter `domain`.

**Data Flow**
- Capture: Form -> schema validation -> use case -> repository -> SQLite.
- Recherche: Query parse -> normalisation -> use case -> repository -> résultats UI.

### File Organization Patterns

**Configuration Files**
- Racine : `package.json`, `tsconfig.json`, `app.json`, `babel.config.js`, `.env.example`.
- CI dans `.github/workflows`.

**Source Organization**
- Découpage par couches + features (voir arbre).
- Interdiction de court-circuiter les frontières.

**Test Organization**
- Unit tests domaine/data/features.
- Helpers communs dans `src/test/helpers`.

**Asset Organization**
- Assets UI centralisés dans `shared/ui` (et `assets/` Expo quand ajouté).

### Development Workflow Integration

**Development Server Structure**
- Expo dev server via racine projet.
- Provider pattern en `src/app/providers`.

**Build Process Structure**
- EAS build exploite config racine + structure `src/*`.

**Deployment Structure**
- iOS/Android pilotés via Expo/EAS ; architecture prête pour pipeline qualité.

## Architecture Validation Results

### Coherence Validation ✅

**Decision Compatibility**  
- Les choix techniques sont cohérents entre eux : Expo + React Native + TypeScript + SQLite local + Zustand.
- Aucune contradiction détectée entre offline-first et trajectoire future (sync post-MVP).
- Les versions choisies sont compatibles avec l’écosystème Expo SDK 55.

**Pattern Consistency**  
- Les patterns (naming, structure, format, process) sont alignés avec les décisions core.
- Les conventions évitent les conflits entre agents sur nommage/placement/formats.

**Structure Alignment**  
- L’arborescence proposée supporte correctement les frontières `features/domain/data/shared`.
- Les points d’intégration sont explicites et non ambigus.

### Requirements Coverage Validation ✅

**Epic/Feature Coverage**  
- Capture, recherche, détail, settings et qualité transverse sont couverts structurellement.
- Les stories S1/S2/S3 sont implémentables avec cette architecture.

**Functional Requirements Coverage**  
- FR création/édition/suppression : couverts via use cases + repositories.
- FR recherche opérateurs + filtres + contexte : couverts via services domaine + index local.
- FR offline et local storage : couverts via SQLite local + flux UI dédiés.

**Non-Functional Requirements Coverage**  
- Performance : supportée par indexation locale + découplage UI/data.
- Robustesse : migrations + source de vérité locale.
- Accessibilité : états UX explicites et base de composants partagés.
- Évolutivité : ports/adapters prévus pour sync/export/audio.

### Implementation Readiness Validation ✅

**Decision Completeness**  
- Décisions critiques documentées.
- Stack, data, state, boundaries, patterns spécifiés.

**Structure Completeness**  
- Arborescence complète fournie, non générique.
- Mapping exigences -> dossiers/composants explicite.

**Pattern Completeness**  
- Conflits potentiels principaux couverts (naming, format, process, frontières).
- Exemples “good vs anti-patterns” définis.

### Gap Analysis Results

**Critical Gaps:**  
- Aucun gap bloquant détecté pour lancer S1.

**Important Gaps (à traiter tôt en implémentation):**
1. Définir précisément le schéma SQL final (`notes`, `tags`, `note_tags`, `timecodes`) avant story data.
2. Formaliser la stratégie d’ID (UUID string vs autre) et la conserver partout.
3. Définir un contrat exact des erreurs domaine (`code` standardisés).

**Nice-to-Have Gaps:**
- Ajouter ADRs détaillés par thème (data, search, offline sync futur).
- Ajouter conventions de commit/branching dans un guide repo court.

### Architecture Completeness Checklist

**✅ Requirements Analysis**
- [x] Contexte projet analysé
- [x] Complexité évaluée
- [x] Contraintes techniques identifiées
- [x] Concerns transverses cartographiés

**✅ Architectural Decisions**
- [x] Décisions critiques documentées
- [x] Stack technique spécifiée
- [x] Patterns d’intégration définis
- [x] NFR majeurs adressés

**✅ Implementation Patterns**
- [x] Nommage défini
- [x] Structure définie
- [x] Communication/payloads cadrés
- [x] Processus erreur/loading documentés

**✅ Project Structure**
- [x] Arborescence complète
- [x] Frontières de composants établies
- [x] Points d’intégration mappés
- [x] Mapping exigences -> structure complété

### Architecture Readiness Assessment

**Overall Status:** READY FOR IMPLEMENTATION  
**Confidence Level:** High

**Key Strengths**
- Cœur métier clair, architecture sobre et testable.
- Offline-first natif au design (et non ajouté après coup).
- Découplage suffisant pour évoluer sans casser la V1.

**Areas for Future Enhancement**
- Sync cloud, auth, partage, export, audio avancé (post-MVP).
- Observabilité plus riche (dashboard métriques produit).

### Implementation Handoff

**AI Agent Guidelines**
- Respecter strictement les frontières `features/domain/data/shared`.
- Ne jamais faire de SQL dans l’UI.
- Utiliser les conventions de nommage/formats définies.
- Se référer à `architecture.md` en cas d’arbitrage technique.

**First Implementation Priority**
- Initialiser le starter Expo TypeScript puis poser la structure cible avant d’implémenter S1.
