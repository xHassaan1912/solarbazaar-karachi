import { describe, expect, it } from "vitest";
import {
  sellerRegistrationSchema,
  requirementSchema,
  proposalSchema,
  orderCreateSchema,
  protectionClaimSchema,
  reviewSchema,
  evaluateMilestoneTransition,
  evaluateClaimResolution,
} from "@/lib/validation";

describe("SolarBazaar domain validation & workflow rules (TDD)", () => {
  it("validates certified seller registration with PEC license and AEDB category", () => {
    const valid = sellerRegistrationSchema.safeParse({
      businessName: "K-Solar Power Pvt Ltd",
      ownerName: "Zain Ali",
      email: "zain@ksolar.pk",
      phone: "0300-1122334",
      karachiAreas: ["DHA", "Clifton"],
      segment: "both",
      pecLicenseNo: "PEC-C1-55210",
      aedbCategory: "C1",
      securityBondPkr: 1_000_000,
      yearsExperience: 5,
      description: "Turnkey residential and commercial solar EPC in Karachi.",
    });
    expect(valid.success).toBe(true);

    const invalidBond = sellerRegistrationSchema.safeParse({
      businessName: "Unbonded Installer",
      ownerName: "Test",
      email: "bad@example.com",
      phone: "0300-1111111",
      karachiAreas: ["DHA"],
      segment: "residential",
      pecLicenseNo: "PEC-123",
      aedbCategory: "C2",
      securityBondPkr: 50_000, // below minimum PKR 250,000 security bond
      yearsExperience: 1,
      description: "Too small bond",
    });
    expect(invalidBond.success).toBe(false);
  });

  it("enforces valid budget range on buyer requirement requests", () => {
    const badBudget = requirementSchema.safeParse({
      buyerName: "Ali Raza",
      buyerPhone: "0321-5556677",
      propertyType: "residential",
      karachiArea: "DHA",
      address: "House 12, Phase 6",
      monthlyBillPkr: 70_000,
      requiredKw: 10,
      budgetMinPkr: 2_000_000,
      budgetMaxPkr: 1_000_000, // max < min should fail
      systemType: "hybrid",
      roofType: "RCC Concrete",
      notes: "Need Tier-1 panels",
    });
    expect(badBudget.success).toBe(false);
  });

  it("validates seller proposals, orders, protection claims, and reviews", () => {
    expect(
      proposalSchema.safeParse({
        requirementId: 1,
        sellerId: 1,
        proposedKw: 10,
        quotedPricePkr: 1_420_000,
        panelBrand: "Longi Hi-MO 6",
        inverterBrand: "Inverex Nitrox 10kW",
        batteryDetails: "10kWh Lithium",
        estimatedDays: 4,
        warrantyYears: 12,
        solutionDetails: "Full turnkey install with serial verification and KE net-metering.",
      }).success
    ).toBe(true);

    expect(
      orderCreateSchema.safeParse({
        systemId: 1,
        buyerName: "Ahsan",
        buyerPhone: "0300-4445566",
        propertyType: "residential",
        karachiArea: "Clifton",
        address: "Block 4, Clifton",
        roofType: "RCC Concrete",
        requirementsNotes: "Elevated frame",
      }).success
    ).toBe(true);

    expect(
      protectionClaimSchema.safeParse({
        orderId: 1,
        buyerName: "Ahsan",
        category: "theft",
        description: "Missing 2 solar panels from roof delivery.",
        claimedAmountPkr: 120_000,
      }).success
    ).toBe(true);

    expect(
      reviewSchema.safeParse({
        sellerId: 1,
        buyerName: "Ahsan",
        rating: 5,
        comment: "Verified serials and clean installation.",
      }).success
    ).toBe(true);
  });

  it("enforces milestone escrow rules (requires CNIC for visit & serials for Milestone 1)", () => {
    expect(() =>
      evaluateMilestoneTransition({
        currentStatus: "escrow_funded",
        currentEscrowStatus: "funded",
        action: "verify_hardware",
        panelSerialNo: "",
        inverterSerialNo: "",
      })
    ).toThrowError(/serial/i);

    const m1 = evaluateMilestoneTransition({
      currentStatus: "site_visit_scheduled",
      currentEscrowStatus: "funded",
      action: "verify_hardware",
      panelSerialNo: "LNG-2026-001",
      inverterSerialNo: "INV-2026-999",
    });
    expect(m1.nextStatus).toBe("inspection_pending");
    expect(m1.nextEscrowStatus).toBe("milestone_1_released");

    expect(() =>
      evaluateMilestoneTransition({
        currentStatus: "disputed",
        currentEscrowStatus: "frozen",
        action: "confirm_handover",
      })
    ).toThrowError(/frozen/i);
  });

  it("evaluates admin protection claim resolution outcomes accurately", () => {
    const refunded = evaluateClaimResolution("refund_buyer");
    expect(refunded.claimStatus).toBe("resolved_refunded");
    expect(refunded.escrowStatus).toBe("refunded");
    expect(refunded.suspendSeller).toBe(false);

    const suspended = evaluateClaimResolution("refund_and_suspend");
    expect(suspended.claimStatus).toBe("resolved_refunded");
    expect(suspended.escrowStatus).toBe("refunded");
    expect(suspended.suspendSeller).toBe(true);

    const reassigned = evaluateClaimResolution("reassign_backup");
    expect(reassigned.claimStatus).toBe("resolved_reassigned");
    expect(reassigned.escrowStatus).toBe("funded");
  });
});
