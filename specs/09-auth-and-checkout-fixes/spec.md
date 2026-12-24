# Spec 09: Authentication (Buyer / Seller / Admin) & Checkout Validation Fix

## Goal
1. Add real email/password Sign Up (`/auth/signup`) with explicit **Buyer vs. Certified Seller** role selection, Log In (`/auth/login`), and HTTP-only session management stored in Neon Postgres.
2. Replace the static role switcher in the Header with real authenticated user state (`Log In` / `Sign Up` when logged out; Name + Role Badge + `Log Out` when logged in).
3. Fix checkout and form validation UX by rendering exact per-field error messages under each input, relaxing demo-blocking minimums, and auto-filling the logged-in user's name & phone.
