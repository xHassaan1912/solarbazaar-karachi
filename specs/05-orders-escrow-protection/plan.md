# Plan 05: System Checkout, Milestone Escrow Tracker & Protection Claims

## UI Layout (Matches Stitch `solar_system_detail_seller_profile` & `managed_order_escrow_protection`)
- `/systems/[id]`: 60/40 split with solar plant image, 2x2 Technical Specifications grid, Certified Seller Card with PEC/AEDB + Security Bond badges + masked phone + recent verified buyer reviews, and sticky `Order with Platform Escrow Protection` checkout card (with Buyer Name, Phone, Karachi Area, Address, Roof Type, and live 2.5%/1.5% breakdown).
- `/orders`: Managed order selector + active order header with `Remaining Escrow Balance`, 5-step horizontal Milestone Stepper, 2-column Verified Home Visit & Anti-Fake Gear card + Transparent Escrow & Commission Breakdown card, and bottom action bar (`Confirm Handover & Release Final Payment`, `Rate Seller` modal, `Report Mismanagement / Theft (Freeze Escrow)` modal).
