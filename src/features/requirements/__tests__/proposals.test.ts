import { describe, expect, it } from "vitest";
import { rankProposalsForBudget, isWithinBuyerBudget } from "@/features/requirements/helpers";

describe("Proposal ranking & budget fit helpers (TDD)", () => {
  it("identifies whether a seller proposal is within buyer PKR budget", () => {
    expect(isWithinBuyerBudget(1_440_000, 1_300_000, 1_550_000)).toBe(true);
    expect(isWithinBuyerBudget(1_700_000, 1_300_000, 1_550_000)).toBe(false);
  });

  it("ranks in-budget proposals above over-budget ones and sorts by price", () => {
    const ranked = rankProposalsForBudget(
      [
        { id: 1, quoted_price_pkr: 1_700_000, seller_rating_avg: 4.9 },
        { id: 2, quoted_price_pkr: 1_495_000, seller_rating_avg: 4.8 },
        { id: 3, quoted_price_pkr: 1_440_000, seller_rating_avg: 4.9 },
      ],
      1_300_000,
      1_550_000
    );
    expect(ranked.map((p) => p.id)).toEqual([3, 2, 1]);
  });
});
