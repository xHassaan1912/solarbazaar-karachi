import crypto from "node:crypto";
import { z } from "zod";

export type UserRole = "buyer" | "seller" | "admin";

export interface AuthUser {
  id: number;
  full_name: string;
  email: string;
  phone: string;
  role: UserRole;
  seller_id: number | null;
}

export const SESSION_COOKIE_NAME = "sb_session";

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, key] = storedHash.split(":");
  if (!salt || !key) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, "hex");
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export const signupSchema = z
  .object({
    role: z.enum(["buyer", "seller"]),
    fullName: z.string().trim().min(2, "Please enter your full name (at least 2 characters)"),
    email: z.string().trim().email("Please enter a valid email address"),
    phone: z.string().trim().min(7, "Please enter a valid phone number (at least 7 digits)"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    businessName: z.string().trim().optional(),
    pecLicenseNo: z.string().trim().optional(),
    aedbCategory: z.enum(["C1", "C2", "C3"]).optional(),
    karachiArea: z.string().trim().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.role === "seller") {
      if (!data.businessName || data.businessName.length < 3) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["businessName"],
          message: "Company / EPC business name is required for sellers",
        });
      }
      if (!data.pecLicenseNo || data.pecLicenseNo.length < 4) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["pecLicenseNo"],
          message: "PEC license number is required for sellers",
        });
      }
    }
  });

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
  password: z.string().min(4, "Please enter your password"),
});
