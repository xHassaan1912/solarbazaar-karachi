# Plan 10: Strict 5-Step Milestone Progression

- `src/lib/validation.ts`: Add `complete_installation` action and enforce exact `currentStatus` preconditions for every transition (`escrow_funded` -> `site_visit_scheduled` -> `hardware_verified` -> `inspection_pending` -> `completed`).
- `src/app/api/orders/[id]/route.ts`: Accept `complete_installation` in PATCH schema.
- `src/features/orders/milestones.ts`: Map all 5 statuses accurately to step index (1..5) and helper `canBuyerConfirmHandover(status, escrowStatus)`.
- `src/features/orders/components/OrdersTrackerView.tsx`: Show clear step-by-step progress status, disable `Confirm Handover & Release Final Payment` until `status === 'inspection_pending'` (Steps 1–4 complete), and explain which seller step is currently pending.
- `src/features/sellers/components/SellerPortalView.tsx`: Show the exact next seller button for each order step (`Step 2: Dispatch CNIC Technician` -> `Step 3: Log Serials & Release 50%` -> `Step 4: Mark Installation Ready for Buyer`).
