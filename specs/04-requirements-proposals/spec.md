# Spec 04: Buyer Requirements & Seller Proposals Comparison

## Status
Pending (`feat/04-requirements-proposals`)

## Goal
Allow Karachi residential and commercial buyers to post exact solar requirements & PKR budget (`/requirements`), view detailed certified seller proposals side-by-side, and accept a proposal directly into an escrow-funded order.

## Acceptance Criteria
- Posting a requirement persists to Neon Postgres and updates the open requests list.
- Accepting a proposal marks it accepted, rejects competing bids, and creates a funded order with exact 2.5%/1.5% commission breakdown.
