import { describe, expect, it } from "vitest";
import {
  hashPassword,
  verifyPassword,
  signupSchema,
  loginSchema,
} from "@/lib/auth";

describe("Authentication helpers & role-based signup schemas (TDD)", () => {
  it("hashes passwords with salt and verifies matching vs wrong passwords", () => {
    const hash = hashPassword("demo1234");
    expect(hash).toContain(":");
    expect(verifyPassword("demo1234", hash)).toBe(true);
    expect(verifyPassword("wrongpass", hash)).toBe(false);
  });

  it("allows signing up as a buyer with name, email, phone, and password", () => {
    const res = signupSchema.safeParse({
      role: "buyer",
      fullName: "Hassaan Nauman",
      email: "hassaan@example.com",
      phone: "0300-1234567",
      password: "password123",
    });
    expect(res.success).toBe(true);
  });

  it("requires businessName and pecLicenseNo when signing up as a seller", () => {
    const missingSellerFields = signupSchema.safeParse({
      role: "seller",
      fullName: "Tariq Mahmood",
      email: "tariq@solar.pk",
      phone: "0300-1234567",
      password: "password123",
    });
    expect(missingSellerFields.success).toBe(false);

    const validSeller = signupSchema.safeParse({
      role: "seller",
      fullName: "Tariq Mahmood",
      email: "tariq@solar.pk",
      phone: "0300-1234567",
      password: "password123",
      businessName: "Karachi Solar EPC",
      pecLicenseNo: "PEC-C1-99210",
      aedbCategory: "C1",
      karachiArea: "DHA",
    });
    expect(validSeller.success).toBe(true);
  });

  it("validates login credentials", () => {
    expect(
      loginSchema.safeParse({ email: "buyer@solarbazaar.pk", password: "demo1234" }).success
    ).toBe(true);
    expect(
      loginSchema.safeParse({ email: "bad-email", password: "123" }).success
    ).toBe(false);
  });
});
