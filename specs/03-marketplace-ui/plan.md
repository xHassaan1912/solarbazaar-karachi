# Plan 03: Design System, Shared Layout & Marketplace Home

## Design Tokens (from Google Stitch `solarbazaar_karachi_design_system.md`)
- Canvas: `#F8FAFC`, Card Surface: `#FFFFFF`, Border: `#E2E8F0`
- Headings: `#0F172A` (`Plus Jakarta Sans`), Body: `#475569` (`Inter`), Monospace IDs/CNIC/Serials: `JetBrains Mono`
- Primary CTA: Solar Amber `#F59E0B` (hover `#D97706`) with `#0F172A` text
- Trust/Verified: Emerald `#059669` / `#006C4A` on `#ECFDF5`
- Alert/Freeze: Crimson `#DC2626` on `#FEF2F2`

## Components
- `src/app/layout.tsx`, `src/app/globals.css`
- `src/components/layout/Header.tsx` (nav links, active amber underline, `Buyer | Seller | Admin` role switcher, emerald trust strip)
- `src/components/layout/Footer.tsx`
- `src/features/marketplace/filter.ts` (pure client filter helper tested with Vitest)
- `src/features/marketplace/components/MarketplaceView.tsx`
- `src/app/page.tsx` (Server Component loading live Neon Postgres solar systems)
