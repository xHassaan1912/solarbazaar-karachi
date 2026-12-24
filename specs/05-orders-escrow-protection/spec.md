# Spec 05: System Checkout, Milestone Escrow & Protection Claims

## Status
Pending (`feat/05-orders-escrow-protection`)

## Goal
Build `/systems/[id]` checkout with transparent 2.5%/1.5% fee breakdown and `/orders` managed order tracker with CNIC technician info, Tier-1 panel/inverter serial verification (Milestone 1), handover confirmation (Milestone 2), buyer reviews, and "Report Mismanagement / Theft (Freeze Escrow)".

## Acceptance Criteria
- Filing a protection claim immediately sets `escrow_status = 'frozen'` and `status = 'disputed'`.
- Confirming handover releases Milestone 2 and allows rating the seller.
