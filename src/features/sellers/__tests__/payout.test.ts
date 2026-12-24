import { describe, expect, it } from "vitest";
import { getSellerBidPayoutPreview } from "@/features/sellers/payout";

describe("Seller bid payout preview helper (TDD)", () => {
  it("computes residential -2.5% seller commission and net payout", () => {
    const preview = getSellerBidPayoutPreview(1_420_000, "residential", 10);
    expect(preview.ratePercent).toBe(2.5);
    expect(preview.commissionPkr).toBe(35_500);
    expect(preview.netPayoutPkr).toBe(1_384_500);
  });

  it("returns zeroes cleanly for invalid/empty bid input", () => {
    const preview = getSellerBidPayoutPreview(0, "commercial", 50);
    expect(preview.netPayoutPkr).toBe(0);
    expect(preview.commissionPkr).toBe(0);
  });
});
