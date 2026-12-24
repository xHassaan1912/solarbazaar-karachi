import { describe, expect, it } from "vitest";
import { getMilestoneStepIndex, computeRemainingEscrowPkr } from "@/features/orders/milestones";

describe("Order milestone stepper & escrow balance helpers (TDD)", () => {
  it("maps order status to the correct 1-based milestone step index", () => {
    expect(getMilestoneStepIndex("escrow_funded")).toBe(1);
    expect(getMilestoneStepIndex("site_visit_scheduled")).toBe(2);
    expect(getMilestoneStepIndex("inspection_pending")).toBe(4);
    expect(getMilestoneStepIndex("completed")).toBe(5);
  });

  it("calculates exact remaining escrow balance", () => {
    expect(computeRemainingEscrowPkr(1_455_500, 682_500, "milestone_1_released")).toBe(773_000);
    expect(computeRemainingEscrowPkr(1_455_500, 1_365_000, "released")).toBe(0);
    expect(computeRemainingEscrowPkr(1_455_500, 0, "refunded")).toBe(0);
  });
});
