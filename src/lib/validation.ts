import { z } from "zod";

export const sellerRegistrationSchema = z.object({
  businessName: z.string().trim().min(3, "Business name is required"),
  ownerName: z.string().trim().min(2, "Owner name is required"),
  email: z.string().trim().email("Valid email is required"),
  phone: z.string().trim().min(10, "Valid Karachi phone is required"),
  karachiAreas: z.array(z.string().trim().min(1)).min(1, "Select at least one Karachi area"),
  segment: z.enum(["residential", "commercial", "both"]),
  pecLicenseNo: z.string().trim().min(4, "PEC license number is required"),
  aedbCategory: z.enum(["C1", "C2", "C3"]),
  securityBondPkr: z.number().int().min(250_000, "Minimum security bond is PKR 250,000"),
  yearsExperience: z.number().int().min(0).max(50),
  description: z.string().trim().min(10, "Provide a brief description of your EPC services"),
});

export const systemCreateSchema = z.object({
  sellerId: z.number().int().positive(),
  title: z.string().trim().min(5),
  segment: z.enum(["residential", "commercial"]),
  systemType: z.enum(["hybrid", "on-grid", "off-grid"]),
  capacityKw: z.number().positive().max(1000),
  pricePkr: z.number().int().min(100_000),
  monthlySavingsPkr: z.number().int().min(1_000),
  panelBrand: z.string().trim().min(2),
  inverterBrand: z.string().trim().min(2),
  batteryIncluded: z.boolean(),
  netMeteringIncluded: z.boolean(),
  warrantyYears: z.number().int().min(1).max(30),
  installationDays: z.number().int().min(1).max(60),
  karachiAreas: z.array(z.string().trim().min(1)).min(1),
  description: z.string().trim().min(10),
});

export const requirementSchema = z
  .object({
    buyerName: z.string().trim().min(2),
    buyerPhone: z.string().trim().min(10),
    propertyType: z.enum(["residential", "commercial"]),
    karachiArea: z.string().trim().min(2),
    address: z.string().trim().min(5),
    monthlyBillPkr: z.number().int().min(5_000),
    requiredKw: z.number().positive().max(1000),
    budgetMinPkr: z.number().int().min(100_000),
    budgetMaxPkr: z.number().int().min(100_000),
    systemType: z.enum(["hybrid", "on-grid", "off-grid"]),
    roofType: z.string().trim().min(2),
    notes: z.string().trim().default(""),
  })
  .refine((data) => data.budgetMaxPkr >= data.budgetMinPkr, {
    message: "Maximum budget must be greater than or equal to minimum budget",
    path: ["budgetMaxPkr"],
  });

export const proposalSchema = z.object({
  requirementId: z.number().int().positive(),
  sellerId: z.number().int().positive(),
  proposedKw: z.number().positive().max(1000),
  quotedPricePkr: z.number().int().min(100_000),
  panelBrand: z.string().trim().min(2),
  inverterBrand: z.string().trim().min(2),
  batteryDetails: z.string().trim().min(2),
  estimatedDays: z.number().int().min(1).max(60),
  warrantyYears: z.number().int().min(1).max(30),
  solutionDetails: z.string().trim().min(15, "Explain how you will meet the buyer's requirements"),
});

export const orderCreateSchema = z.object({
  systemId: z.number().int().positive(),
  buyerName: z.string().trim().min(2, "Please enter your name (at least 2 characters)"),
  buyerPhone: z.string().trim().min(7, "Please enter a valid phone number (at least 7 digits)"),
  propertyType: z.enum(["residential", "commercial"]),
  karachiArea: z.string().trim().min(2, "Please select a Karachi area"),
  address: z.string().trim().min(3, "Please enter your installation address (at least 3 characters)"),
  roofType: z.string().trim().min(2, "Please select your roof type"),
  requirementsNotes: z.string().trim().default(""),
  visitDate: z.string().trim().optional(),
});

export const protectionClaimSchema = z.object({
  orderId: z.number().int().positive(),
  buyerName: z.string().trim().min(2),
  category: z.enum(["mismanagement", "theft", "fake_equipment", "delay"]),
  severity: z.enum(["high", "critical"]).optional(),
  description: z.string().trim().min(10),
  claimedAmountPkr: z.number().int().min(1_000),
});

export const reviewSchema = z.object({
  sellerId: z.number().int().positive(),
  orderId: z.number().int().positive().optional(),
  buyerName: z.string().trim().min(2),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(5),
});

export type OrderStatus =
  | "escrow_funded"
  | "site_visit_scheduled"
  | "hardware_verified"
  | "installing"
  | "inspection_pending"
  | "completed"
  | "disputed";

export type EscrowStatus =
  | "funded"
  | "milestone_1_released"
  | "frozen"
  | "released"
  | "refunded";

export type MilestoneAction =
  | "schedule_visit"
  | "verify_hardware"
  | "complete_installation"
  | "confirm_handover";

export interface MilestoneTransitionInput {
  currentStatus: OrderStatus;
  currentEscrowStatus: EscrowStatus;
  action: MilestoneAction;
  visitDate?: string;
  technicianName?: string;
  technicianCnicLast4?: string;
  panelSerialNo?: string;
  inverterSerialNo?: string;
}

export function evaluateMilestoneTransition(input: MilestoneTransitionInput): {
  nextStatus: OrderStatus;
  nextEscrowStatus: EscrowStatus;
  releaseFraction: number; // 0, 0.5, or 1
} {
  if (input.currentEscrowStatus === "frozen" || input.currentStatus === "disputed") {
    throw new Error("Order escrow is frozen due to an active protection claim.");
  }

  if (input.action === "schedule_visit") {
    if (input.currentStatus !== "escrow_funded") {
      throw new Error("Step 2 (CNIC Technician Visit) can only be scheduled after Step 1 (Escrow Funded).");
    }
    if (!input.technicianName?.trim() || !input.technicianCnicLast4?.trim() || !input.visitDate?.trim()) {
      throw new Error("Technician name, CNIC last 4 digits, and visit date are required.");
    }
    return {
      nextStatus: "site_visit_scheduled",
      nextEscrowStatus: input.currentEscrowStatus,
      releaseFraction: 0,
    };
  }

  if (input.action === "verify_hardware") {
    if (input.currentStatus !== "site_visit_scheduled") {
      throw new Error("Step 3 (Hardware Serial Verification) requires Step 2 (CNIC Technician Visit) to be completed first.");
    }
    if (!input.panelSerialNo?.trim() || !input.inverterSerialNo?.trim()) {
      throw new Error("Panel and inverter serial numbers are required to release Milestone 1.");
    }
    return {
      nextStatus: "hardware_verified",
      nextEscrowStatus: "milestone_1_released",
      releaseFraction: 0.5,
    };
  }

  if (input.action === "complete_installation") {
    if (input.currentStatus !== "hardware_verified") {
      throw new Error("Step 4 (Complete Installation) requires Step 3 (Hardware Serial Verification) first.");
    }
    return {
      nextStatus: "inspection_pending",
      nextEscrowStatus: input.currentEscrowStatus,
      releaseFraction: 0.5,
    };
  }

  if (input.action === "confirm_handover") {
    if (input.currentStatus !== "inspection_pending") {
      throw new Error(
        "Step 5 (Confirm Handover) is only available after Steps 1-4 (CNIC visit, serial verification, and installation) are complete."
      );
    }
    return {
      nextStatus: "completed",
      nextEscrowStatus: "released",
      releaseFraction: 1,
    };
  }

  throw new Error("Unsupported milestone action.");
}

export type ClaimResolutionAction =
  | "refund_buyer"
  | "refund_and_suspend"
  | "reassign_backup";

export function evaluateClaimResolution(action: ClaimResolutionAction): {
  claimStatus: "resolved_refunded" | "resolved_reassigned";
  escrowStatus: EscrowStatus;
  orderStatus: OrderStatus;
  suspendSeller: boolean;
} {
  if (action === "refund_buyer") {
    return {
      claimStatus: "resolved_refunded",
      escrowStatus: "refunded",
      orderStatus: "disputed",
      suspendSeller: false,
    };
  }
  if (action === "refund_and_suspend") {
    return {
      claimStatus: "resolved_refunded",
      escrowStatus: "refunded",
      orderStatus: "disputed",
      suspendSeller: true,
    };
  }
  return {
    claimStatus: "resolved_reassigned",
    escrowStatus: "funded",
    orderStatus: "escrow_funded",
    suspendSeller: false,
  };
}
