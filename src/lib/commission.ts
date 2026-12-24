export type Segment = "residential" | "commercial";

export interface CommissionBreakdown {
  basePricePkr: number;
  segment: Segment;
  capacityKw: number;
  rateBps: number; // 250 = 2.5%, 150 = 1.5%
  ratePercent: number; // 2.5 or 1.5
  buyerCommissionPkr: number;
  sellerCommissionPkr: number;
  buyerTotalPkr: number;
  sellerPayoutPkr: number;
  platformRevenuePkr: number;
  milestone1PayoutPkr: number;
  milestone2PayoutPkr: number;
}

export const RESIDENTIAL_COMMISSION_BPS = 250; // 2.5% each side
export const COMMERCIAL_LARGE_COMMISSION_BPS = 150; // 1.5% each side for >= 25kW commercial
export const LARGE_COMMERCIAL_THRESHOLD_KW = 25;

/**
 * Computes transparent platform commission & milestone escrow breakdown.
 * - Residential (< 25kW or residential segment): 2.5% buyer + 2.5% seller (5.0% total)
 * - Large Commercial (commercial segment and >= 25kW): 1.5% buyer + 1.5% seller (3.0% total)
 */
export function calculateCommissionBreakdown(
  basePricePkr: number,
  segment: Segment,
  capacityKw: number
): CommissionBreakdown {
  if (!Number.isFinite(basePricePkr) || basePricePkr <= 0) {
    throw new Error("Base price must be a positive number.");
  }

  const normalizedBase = Math.round(basePricePkr);
  const isLargeCommercial =
    segment === "commercial" && capacityKw >= LARGE_COMMERCIAL_THRESHOLD_KW;
  const rateBps = isLargeCommercial
    ? COMMERCIAL_LARGE_COMMISSION_BPS
    : RESIDENTIAL_COMMISSION_BPS;

  const buyerCommissionPkr = Math.round((normalizedBase * rateBps) / 10000);
  const sellerCommissionPkr = Math.round((normalizedBase * rateBps) / 10000);
  const buyerTotalPkr = normalizedBase + buyerCommissionPkr;
  const sellerPayoutPkr = normalizedBase - sellerCommissionPkr;
  const platformRevenuePkr = buyerCommissionPkr + sellerCommissionPkr;

  const milestone1PayoutPkr = Math.floor(sellerPayoutPkr / 2);
  const milestone2PayoutPkr = sellerPayoutPkr - milestone1PayoutPkr;

  return {
    basePricePkr: normalizedBase,
    segment,
    capacityKw,
    rateBps,
    ratePercent: rateBps / 100,
    buyerCommissionPkr,
    sellerCommissionPkr,
    buyerTotalPkr,
    sellerPayoutPkr,
    platformRevenuePkr,
    milestone1PayoutPkr,
    milestone2PayoutPkr,
  };
}
