import type { EscrowStatus, OrderStatus } from "@/lib/validation";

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
