# ADR-001 Core Decisions

## Status

Accepted

## Context

Sparkay V1 needs a robust offline-first mobile architecture.

## Decision

- Expo + React Native + TypeScript.
- SQLite local storage (`expo-sqlite`) as source of truth.
- Layered structure: `features`, `domain`, `data`, `shared`.
- State management with Zustand.

## Consequences

- Fast MVP delivery with consistent cross-platform behavior.
- Clear separation of concerns for multi-agent implementation.
