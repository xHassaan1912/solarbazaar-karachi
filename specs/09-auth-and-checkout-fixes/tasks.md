# Tasks 09: Auth & Checkout Validation Fix

- [x] Create `feat/09-auth-and-checkout-fixes` branch
- [x] **RED:** Write failing test `src/lib/__tests__/auth.test.ts`
- [x] **GREEN:** Add `users` & `sessions` tables + seed accounts to Neon Postgres (`npm run db:setup`)
- [x] **GREEN:** Implement `src/lib/auth.ts`, `src/lib/auth-server.ts`, and `/api/auth/*` routes
- [x] **GREEN:** Build `/auth/signup`, `/auth/login`, role-aware `Header.tsx`, and role guards on `/seller` & `/admin`
- [x] **GREEN:** Fix per-field validation errors & logged-in user auto-fill in `SystemCheckoutView.tsx`
- [x] **VERIFY:** Run `npm test` (27/27), `npm run test:visual` (5/5), `npm run typecheck`, `npm run build`
- [ ] Merge `feat/09-auth-and-checkout-fixes` into `main` with `--no-ff` and push to GitHub
