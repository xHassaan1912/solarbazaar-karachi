import { calculateCommissionBreakdown, type Segment } from "@/lib/commission";

export function getSellerBidPayoutPreview(
  quotedPricePkr: number,
  segment: Segment,
  capacityKw: number
): {
  quotedPricePkr: number;
  ratePercent: number;
  commissionPkr: number;
  netPayoutPkr: number;
} {
  if (!Number.isFinite(quotedPricePkr) || quotedPricePkr <= 0) {
    return {
      quotedPricePkr: 0,
      ratePercent: segment === "commercial" && capacityKw >= 25 ? 1.5 : 2.5,
      commissionPkr: 0,
      netPayoutPkr: 0,
    };
  }
  const comm = calculateCommissionBreakdown(quotedPricePkr, segment, capacityKw);
  return {
    quotedPricePkr: comm.basePricePkr,
    ratePercent: comm.ratePercent,
    commissionPkr: comm.sellerCommissionPkr,
    netPayoutPkr: comm.sellerPayoutPkr,
  };
}
