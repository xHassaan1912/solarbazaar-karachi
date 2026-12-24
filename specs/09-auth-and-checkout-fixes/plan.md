# Plan 09: Auth & Checkout Validation Fix

- Database: Add `users` & `sessions` tables to `src/lib/db/schema.sql`, seed 3 demo accounts (`buyer@solarbazaar.pk`, `seller@solarbazaar.pk`, `admin@solarbazaar.pk` / `demo1234`) in `src/lib/db/seed.ts`.
- Auth engine: `src/lib/auth.ts` (`scryptSync` password hashing, HTTP-only `sb_session` cookie, `getCurrentUser`, `signupSchema`, `loginSchema`).
- Auth APIs: `/api/auth/signup`, `/api/auth/login`, `/api/auth/logout`, `/api/auth/me`.
- Auth UI: `/auth/signup` (Buyer vs. Seller role cards + seller PEC/AEDB fields), `/auth/login` (email/password + 1-click Demo Fill buttons), role-aware `Header.tsx`.
- Checkout fix: Relax `orderCreateSchema` minimums with clear messages, render per-field `fields` errors in `SystemCheckoutView.tsx` and `RequirementsView.tsx`, and auto-fill logged-in user's name & phone.
