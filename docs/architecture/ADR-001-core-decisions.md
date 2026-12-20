# ADR-001 Core Decisions

## Status

Accepted

## Context

Sparkay V1 needs a robust offline-first mobile architecture.

## Decision

- Expo + React Native + TypeScript.
- SQLite local storage (`expo-sqlite`) as source of truth.
- Feature-oriented structure: routes in `src/app/`, product features in `src/features/`, persistence in `src/data/db/`, shared helpers in `src/shared/`.
- Empty `src/domain/` is not a layer.
- Screen state uses product stores with `useSyncExternalStore` under `src/features/*/store/`. Zustand is not a dependency.

## Correction (2026-12-20)

The original decision named Zustand and a `features` / `domain` / `data` / `shared` layering. The tree does not use Zustand. `src/domain/` is empty and is not a layer. SQLite remains the source of truth.

## Consequences

- Fast MVP delivery with consistent cross-platform behavior.
- Persistence stays in SQLite. UI stores subscribe with `useSyncExternalStore`; they are glue, not a second source of truth.
