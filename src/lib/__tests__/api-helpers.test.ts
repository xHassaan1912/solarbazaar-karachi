import { describe, expect, it } from "vitest";
import { z } from "zod";
import {
  parsePositiveIntId,
  sanitizePublicSeller,
  sanitizePublicSystem,
  formatZodError,
} from "@/lib/api-helpers";

describe("API helpers & anti-bypass sanitization (TDD)", () => {
  it("parses valid positive integer route IDs and rejects invalid values", () => {
    expect(parsePositiveIntId("42")).toBe(42);
    expect(parsePositiveIntId("0")).toBeNull();
    expect(parsePositiveIntId("-5")).toBeNull();
    expect(parsePositiveIntId("abc")).toBeNull();
  });

  it("masks seller phone on public seller and system payloads (anti-bypass)", () => {
    const publicSeller = sanitizePublicSeller({
      id: 1,
      business_name: "SunGrid",
      phone: "0300-2145890",
    });
    expect(publicSeller.phone).toBe("03**-***5890 (Unlocks on Escrow)");

    const publicSystem = sanitizePublicSystem({
      id: 10,
      title: "10kW Hybrid",
      seller_phone: "0321-8894120",
    });
    expect(publicSystem.seller_phone).toBe("03**-***4120 (Unlocks on Escrow)");
  });

  it("formats Zod validation errors into a clean message and field map", () => {
    const schema = z.object({
      buyerName: z.string().min(2, "Name too short"),
      price: z.number().positive(),
    });
    const parsed = schema.safeParse({ buyerName: "A", price: -10 });
    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      const formatted = formatZodError(parsed.error);
      expect(formatted.error).toContain("Validation failed");
      expect(formatted.fields.buyerName).toBe("Name too short");
      expect(formatted.fields.price).toBeDefined();
    }
  });
});
