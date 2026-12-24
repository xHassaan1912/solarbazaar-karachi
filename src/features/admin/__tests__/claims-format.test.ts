import { describe, expect, it } from "vitest";
import { formatClaimCategory, isBondSufficientForClaim } from "@/features/admin/helpers";

describe("Admin accountability desk helpers (TDD)", () => {
  it("formats claim categories into readable labels", () => {
    expect(formatClaimCategory("fake_equipment")).toBe("Fake Equipment");
    expect(formatClaimCategory("theft")).toBe("Theft");
    expect(formatClaimCategory("mismanagement")).toBe("Mismanagement");
  });

  it("checks whether seller security bond covers the claimed amount", () => {
    expect(isBondSufficientForClaim(500_000, 150_000)).toBe(true);
    expect(isBondSufficientForClaim(250_000, 400_000)).toBe(false);
  });
});
