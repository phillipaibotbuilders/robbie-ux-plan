# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Artifacts

### Robbie UX (`artifacts/robbie-ux`) — preview path: `/`
- React + Vite frontend
- Role: presentation-only. Renders state from Vortex. No orchestration logic.
- Route: `/operator/:planId` — Operator View (read-only diagnostic interface)
- Dark operator theme (navy/cyan/status semantic colors)

### API Server (`artifacts/api-server`) — preview path: `/api`
- Express 5 backend
- `GET /api/robbie/operator-state/:planId` — returns OperatorState (currently fixture data)
- `GET /api/healthz` — health check

## Architecture

Two-repo intent (currently single repo):
1. **Vortex Runtime** = orchestration authority (to be extracted)
2. **Robbie UX** = presentation layer — may render state, capture input, submit intent

Robbie UX invariants:
- No approval logic
- No chain sequencing
- No local plan state persistence
- No actor identity assertion
- `available_actions` must come from Vortex, never hardcoded

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
