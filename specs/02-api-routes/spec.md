# Spec 02: REST API Route Handlers

## Status
Planned (Next branch: `feat/02-api-routes`)

## Goal
Expose thin, Zod-validated Next.js App Router API endpoints backed by `src/lib/db/repositories.ts`.

## Endpoints
- `GET /api/systems`, `POST /api/systems`, `GET /api/systems/[id]`
- `GET /api/sellers`, `POST /api/sellers`, `GET /api/sellers/[id]`, `PATCH /api/sellers/[id]/verify`
- `GET /api/requirements`, `POST /api/requirements`
- `POST /api/proposals`, `POST /api/proposals/[id]/accept`
- `GET /api/orders`, `POST /api/orders`, `PATCH /api/orders/[id]`
- `GET /api/claims`, `POST /api/claims`, `PATCH /api/claims/[id]`
- `POST /api/reviews`
- `GET /api/admin/overview`

## TDD Plan
- **RED:** Write unit/handler tests verifying HTTP 400 on invalid Zod payloads, HTTP 200/201 on valid calls, and masked seller contact fields on public listing responses.
- **GREEN:** Implement all route handlers cleanly.
- **VERIFY:** `npm test` + `npm run typecheck`.
