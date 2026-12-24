import { describe, expect, it } from "vitest";
import { calculateCommissionBreakdown } from "@/lib/commission";
import { estimateKwFromBill, formatPkr, maskPhoneNumber } from "@/lib/format";

describe("calculateCommissionBreakdown", () => {
  it("charges 2.5% from buyer and 2.5% from seller for residential systems", () => {
    const result = calculateCommissionBreakdown(1_400_000, "residential", 10);

    expect(result.rateBps).toBe(250);
    expect(result.ratePercent).toBe(2.5);
    expect(result.buyerCommissionPkr).toBe(35_000);
    expect(result.sellerCommissionPkr).toBe(35_000);
    expect(result.buyerTotalPkr).toBe(1_435_000);
    expect(result.sellerPayoutPkr).toBe(1_365_000);
    expect(result.platformRevenuePkr).toBe(70_000);
    expect(result.milestone1PayoutPkr + result.milestone2PayoutPkr).toBe(
      result.sellerPayoutPkr
    );
  });

  it("applies tiered 1.5% each side for commercial plants >= 25kW", () => {
    const result = calculateCommissionBreakdown(6_000_000, "commercial", 50);

    expect(result.rateBps).toBe(150);
    expect(result.ratePercent).toBe(1.5);
    expect(result.buyerCommissionPkr).toBe(90_000);
    expect(result.sellerCommissionPkr).toBe(90_000);
    expect(result.buyerTotalPkr).toBe(6_090_000);
    expect(result.sellerPayoutPkr).toBe(5_910_000);
    expect(result.platformRevenuePkr).toBe(180_000);
  });

  it("throws on non-positive price", () => {
    expect(() =>
      calculateCommissionBreakdown(0, "residential", 5)
    ).toThrowError();
  });
});

describe("Karachi solar format helpers", () => {
  it("estimates kW from monthly K-Electric bill", () => {
    expect(estimateKwFromBill(35_000)).toBe(5);
    expect(estimateKwFromBill(70_000)).toBe(10);
    expect(estimateKwFromBill(300_000)).toBe(50);
  });

  it("formats PKR and masks seller phone before escrow", () => {
    expect(formatPkr(1_450_000)).toContain("1,450,000");
    expect(maskPhoneNumber("0300-1234567")).toBe(
      "03**-***4567 (Unlocks on Escrow)"
    );
  });
});
