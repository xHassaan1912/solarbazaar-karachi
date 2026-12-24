# Spec 10: Strict 5-Step Milestone Escrow Progression

## Goal
Enforce strict sequential progression across all 5 escrow milestones so an order can never jump from Step 1 (`escrow_funded`) directly to Step 5 (`completed`):
1. Step 1 (`escrow_funded`): Order placed & escrow funded (0% released).
2. Step 2 (`site_visit_scheduled`): Seller dispatches CNIC-verified technician (`schedule_visit`).
3. Step 3 (`hardware_verified`): Seller logs Tier-1 panel & inverter serial numbers (`verify_hardware`, releases Milestone 1 = 50%).
4. Step 4 (`inspection_pending`): Seller completes physical installation (`complete_installation`).
5. Step 5 (`completed`): Buyer confirms working handover (`confirm_handover`, releases Milestone 2 = remaining 50%).
