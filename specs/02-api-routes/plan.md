# Plan 02: REST API Route Handlers

## Architecture
- All route handlers live under `src/app/api/**/route.ts`.
- Shared response/error/masking helpers live in `src/lib/api-helpers.ts`.
- Public listing and seller directory responses mask `seller_phone` / `phone` via `maskPhoneNumber()` to enforce anti-bypass protection before escrow is funded.
- Every `POST` and `PATCH` handler validates JSON bodies with Zod schemas from `src/lib/validation.ts` and returns HTTP 400 with field errors on validation failure.
- Database operations delegate directly to `src/lib/db/repositories.ts`.
