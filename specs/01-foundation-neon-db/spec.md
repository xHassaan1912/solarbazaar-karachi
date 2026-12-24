# Spec 01: Foundation, Neon Postgres & Core Domain Engine

## Status
Completed

## Goal
Establish the Next.js 15 + TypeScript + Tailwind CSS v4 project structure, provision Lakebase Postgres on Neon (`solarbazaar-karachi`), apply relational schema + Karachi seed data, and implement tested commission, validation, and repository modules.

## Deliverables
- Feature-first directory layout under `src/` and `design/`
- Neon Postgres schema (`sellers`, `solar_systems`, `requirement_requests`, `proposals`, `orders`, `protection_claims`, `reviews`) + idempotent Karachi seed data
- Tiered commission engine (`2.5%` each side Residential `< 25kW`, `1.5%` each side Commercial `>= 25kW`, 50/50 milestone escrow)
- Zod boundary schemas and milestone/claim state machine (`src/lib/validation.ts`)
- Typed Neon Postgres repository layer (`src/lib/db/repositories.ts`)

## Acceptance Criteria
- `npm run db:setup` succeeds against Neon Postgres and seeds Karachi data.
- `npm test` passes (`commission.test.ts` + `validation.test.ts`).
- `npm run typecheck` passes with 0 errors.
