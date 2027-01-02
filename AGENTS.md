# Sparkay — instructions agent

## Chat (Guillaume / ce projet)

- Réponds à Guillaume en **français**, prose claire (voir `.cursor/rules/simple-communication.mdc`). Pas de style télégraphique « caveman », sauf si Guillaume le demande explicitement pour un message.
- Identifiants, chemins, commandes, symboles : anglais tels quels.

## Travail dépôt

- Code, commentaires, commits, docs techniques : **anglais**, selon `.cursor/rules/repository-language.mdc`.
- Exception datée 2026-12-20 : les règles agent issues du pack peuvent être en français. Ne pas les réécrire en anglais.
- **Commits** : seulement si Guillaume le demande (voir `.cursor/rules/git-and-product-stage.mdc`).

## Règles

Lire `.cursor/rules/`.

Règles produit (conservées) :

- `simple-communication.mdc`
- `repository-language.mdc`
- `git-and-product-stage.mdc`
- `project-workflow-and-quality.mdc`
- `caveman.mdc`

Règles pack ajoutées (français) :

- `comments.mdc`
- `clean-code-principles.mdc`
- `solid.mdc`
- `typescript-standards.mdc`
- `clean-code.mdc`
- `tests.mdc`
- `layers.mdc`
- `mobile-clone.mdc`
- `merge-ready.mdc`
- `branch-pr-flow.mdc`
- `chantier-on-branch.mdc`
- `quality-review.mdc`

Ne pas ajouter une seconde règle de communication. Overlay BMad du pack : ne pas le coller sous d’autres noms. BMad déjà présent dans ce dépôt reste tel quel.

Métier notes, SQLite, signing, EAS, i18n : produit, hors pack.

## Fin de tâche de code

Depuis la racine :

```bash
bash scripts/quality/run_quality_gate.sh
```

Porte unique : commentaires, métriques du diff, couches, chemins machine, puis `npm run lint`, `npm run typecheck`, `npm test -- --watchAll=false`.

`npm test` lance Jest. Il ne lance plus le lint.

Fin de tâche de code : portes, puis revue courte `quality-review.mdc`. Doc, copy, question : pas cette section.

## Changelog

Un changement produit visible se date dans CHANGELOG.md sous Unreleased.

## Licence

La licence du dépôt est `LICENSE` (PolyForm Noncommercial 1.0.0, plus le grant des binaires officiels). Ne pas réintroduire MIT.

## Clarté

Pour les avertissements de sécurité, les actions irréversibles, ou en cas de confusion : rester pleinement explicite ; ne pas raccourcir au détriment de la sécurité ou de la compréhension.
