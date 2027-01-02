# Sparkay — agent instructions

## Chat (Guillaume / this project)

- Reply to Guillaume in **French**, clear prose (see `.cursor/rules/simple-communication.mdc`). Do not use telegraphic “caveman” style unless Guillaume explicitly requests it for a message.
- Identifiers, paths, commands, and symbols stay in English as-is.

## Repo work

- Code, comments, commits, and technical docs: **English**, per `.cursor/rules/repository-language.mdc`.
- Dated exception 2026-12-20: pack agent rules may stay in French. Do not rewrite them into English.
- **Commits**: only when Guillaume asks (see `.cursor/rules/git-and-product-stage.mdc`).

## Rules

Read `.cursor/rules/`.

Product rules (kept):

- `simple-communication.mdc`
- `repository-language.mdc`
- `git-and-product-stage.mdc`
- `project-workflow-and-quality.mdc`
- `caveman.mdc`

Pack rules added (French):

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

Do not add a second communication rule. Pack BMad overlay: do not paste it under other names. BMad already present in this repo stays as-is.

Notes domain, SQLite, signing, EAS, i18n: product, outside the pack.

## End of a code task

From the repo root:

```bash
bash scripts/quality/run_quality_gate.sh
```

The unique gate runs comments, diff metrics, layers, and machine paths, then `npm run lint`, `npm run typecheck`, and `npm test -- --watchAll=false`.

`npm test` runs Jest. It does not run lint.

End of code task: gates, then short review `quality-review.mdc`. Docs, copy, and questions skip this section.

## Changelog

A visible product change is recorded in CHANGELOG.md under Unreleased.

## License

The repository license is `LICENSE` (PolyForm Noncommercial 1.0.0, plus the official-binaries grant). Do not reintroduce MIT.

## Clarity

For security warnings, irreversible actions, or confusion: be fully explicit; do not shorten at the expense of safety or understanding.
