# SolarBazaar Karachi - Agent & Architecture Guide

## Project Overview

SolarBazaar Karachi is a platform-managed marketplace connecting Karachi residential and commercial buyers with PEC/AEDB-certified solar power plant sellers.

Core domain rules:
- **Certified Sellers:** Sellers register with PEC license number, AEDB category (`C1`, `C2`, `C3`), Karachi service areas, segment (`residential`, `commercial`, `both`), and a refundable security bond.
- **Anti-Bypass Contact Masking:** Direct seller phone/WhatsApp stays masked until an order is placed and escrow is funded.
- **Tiered Commission Engine:**
  - Residential (`< 25 kW`): 2.5% buyer protection fee + 2.5% seller commission (5.0% total).
  - Commercial (`>= 25 kW`): 1.5% buyer protection fee + 1.5% seller commission (3.0% total).
- **Milestone Escrow & Anti-Fake Gear:**
  - 0% released upfront.
  - Milestone 1 (50%): Released after CNIC-verified technician site visit and Tier-1 panel/inverter serial number verification.
  - Milestone 2 (50%): Released after buyer confirms working system handover.
- **Platform Accountability:** Filing a mismanagement, theft, or fake-equipment claim immediately freezes escrow funds and escalates to the Admin Accountability Desk (refund/compensate from escrow + security bond, reassign backup seller, or suspend offending seller).

## Folder Structure (Feature-First)

```text
C:\hackathon\
├── design/                       # Drop exported Google Stitch HTML/Tailwind & screenshots here
├── src/
│   ├── app/                      # Next.js App Router pages & thin API route handlers
│   │   ├── api/                  # REST route handlers (Zod validation -> src/lib/db/repositories.ts)
│   │   ├── requirements/         # Buyer requirement posting & seller proposal comparison
│   │   ├── systems/[id]/         # Solar system detail & escrow-protected order checkout
│   │   ├── orders/               # Managed order tracker, milestone release & protection claims
│   │   ├── sellers/              # Certified seller directory & seller profiles with ratings
│   │   ├── seller/               # Seller portal (proposals, site visits, listings, registration)
│   │   ├── admin/                # Admin accountability desk (claims, commission KPIs, verification)
│   │   ├── layout.tsx
│   │   └── globals.css
│   ├── features/                 # Domain-owned modules
│   │   ├── marketplace/          # components/, hooks/, api/, types.ts, index.ts
│   │   ├── requirements/         # components/, hooks/, api/, types.ts, index.ts
│   │   ├── orders/               # components/, hooks/, api/, types.ts, index.ts
│   │   ├── sellers/              # components/, hooks/, api/, types.ts, index.ts
│   │   └── admin/                # components/, hooks/, api/, types.ts, index.ts
│   ├── components/
│   │   ├── ui/                   # Domain-agnostic UI primitives (Button, Badge, Card, Modal, StarRating)
│   │   └── layout/               # Shared shells (Header with role switcher, Footer)
│   ├── hooks/                    # Shared generic client hooks
│   ├── lib/
│   │   ├── db/                   # Lakebase Postgres on Neon client, schema.sql, seed.ts, repositories.ts
│   │   ├── commission.ts         # Tiered 2.5% / 1.5% commission & milestone escrow math
│   │   ├── env.ts                # Validated server env access (DATABASE_URL)
│   │   └── format.ts             # PKR formatting, K-Electric bill-to-kW estimator, Karachi areas
│   └── types/                    # Shared cross-cutting TypeScript types
├── AGENTS.md
└── package.json
```

## Engineering Rules

1. **Server-First:** Default to React Server Components in `src/app/**/page.tsx`. Add `"use client"` only on interactive leaves.
2. **Feature Isolation:** Import across features only through `src/features/<name>/index.ts`.
3. **Strict TypeScript & Validation:** No `any`. Validate all API inputs with Zod at the boundary.
4. **Database:** Lakebase Postgres on Neon via `@neondatabase/serverless` and pooled `DATABASE_URL` in `.env.local`. Never commit `.env.local`.
5. **Google Stitch UI Import:** Place Stitch HTML/Tailwind exports in `design/`. Extract tokens into `src/app/globals.css` and convert layouts into modular components under `src/components/` and `src/features/`.
6. **Spec-Driven Feature Folders (`specs/`):**
   - Every feature has its own folder under `specs/<nn>-<feature-name>/spec.md` defining scope, acceptance criteria, API/DB contracts, and test cases before implementation starts.
7. **Git Feature-Branch & Clean Merge Workflow:**
   - Create a dedicated branch per spec (`git checkout -b feat/<nn>-<feature-name>`).
   - Commit clean, tested work on the feature branch, verify all tests pass, then merge back into `main` with `--no-ff` so every feature can be cleanly reverted if needed, and push `main` to GitHub.
8. **Strict Test-Driven Development (Red-Green-Refactor):**
   - **RED (Before building any feature):** Always write a focused test first and run `npm test` to confirm it **fails** for the expected missing behavior.
   - **GREEN (Build the feature):** Implement the minimal, clean code required to make the failing test pass.
   - **VERIFY & FIX (After every feature):** Run `npm test` and `npm run typecheck` immediately after completing each feature. If any test or check fails, diagnose and fix the issue before moving to the next feature.
9. **Verification:** Always run `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build` before claiming completion.
10. **UI Verify Visual Testing:** Before changing any component, page, or styles, read the making-ui-changes skill and follow it - reuse before you create, add/update the story or capture in the same change, check the blast radius on shared components, and prove the change with a visual test.
