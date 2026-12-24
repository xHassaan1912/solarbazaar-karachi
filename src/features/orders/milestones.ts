import type { EscrowStatus, OrderStatus } from "@/lib/validation";

/**
 * Returns the 1-based index of the last COMPLETED step (1..5):
 * 1: escrow_funded (Step 1 done, waiting for Step 2 CNIC Visit)
 * 2: site_visit_scheduled (Steps 1-2 done, waiting for Step 3 Hardware Serials)
 * 3: hardware_verified (Steps 1-3 done, 50% released, waiting for Step 4 Installation)
 * 4: inspection_pending (Steps 1-4 done, ready for Step 5 Buyer Handover)
 * 5: completed (All 5 steps done, 100% released)
 */
export function getMilestoneStepIndex(status: OrderStatus): number {
  switch (status) {
    case "escrow_funded":
      return 1;
    case "site_visit_scheduled":
      return 2;
    case "hardware_verified":
      return 3;
    case "installing":
    case "inspection_pending":
      return 4;
    case "completed":
      return 5;
    case "disputed":
      return 3;
  }
}

export function canBuyerConfirmHandover(
  status: OrderStatus,
  escrowStatus: EscrowStatus
): boolean {
  return status === "inspection_pending" && escrowStatus !== "frozen" && escrowStatus !== "refunded";
}

export function getNextMilestoneGuidance(status: OrderStatus): string {
  switch (status) {
    case "escrow_funded":
      return "Step 2 Pending: Waiting for Seller to dispatch a CNIC-verified technician (from Seller Portal).";
    case "site_visit_scheduled":
      return "Step 3 Pending: Waiting for Seller to log Tier-1 Panel & Inverter serial numbers on delivery (releases Milestone 1: 50%).";
    case "hardware_verified":
      return "Step 4 Pending: Hardware verified & 50% released. Waiting for Seller to complete physical installation.";
    case "installing":
      return "Step 4 In Progress: Installation is underway on site.";
    case "inspection_pending":
      return "Step 5 Ready: Installation complete! Inspect your working solar system and click Confirm Handover to release the final 50%.";
    case "completed":
      return "All 5 milestones completed and 100% of net payout released.";
    case "disputed":
      return "Escrow is frozen while Admin reviews your protection claim.";
  }
}

export function computeRemainingEscrowPkr(
  buyerTotalPkr: number,
  escrowReleasedPkr: number,
  escrowStatus: EscrowStatus
): number {
  if (escrowStatus === "released" || escrowStatus === "refunded") {
    return 0;
  }
  return Math.max(0, buyerTotalPkr - escrowReleasedPkr);
}
