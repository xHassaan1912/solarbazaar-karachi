import { NextResponse } from "next/server";
import type { ZodError } from "zod";
import { maskPhoneNumber } from "@/lib/format";

export function parsePositiveIntId(raw: string): number | null {
  if (!/^\d+$/.test(raw)) return null;
  const parsed = Number.parseInt(raw, 10);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
}

export function sanitizePublicSeller<T extends { phone: string }>(seller: T): T {
  return {
    ...seller,
    phone: maskPhoneNumber(seller.phone),
  };
}

export function sanitizePublicSystem<T extends { seller_phone: string }>(system: T): T {
  return {
    ...system,
    seller_phone: maskPhoneNumber(system.seller_phone),
  };
}

export function formatZodError(error: ZodError): {
  error: string;
  fields: Record<string, string>;
} {
  const fields: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "body";
    if (!fields[key]) {
      fields[key] = issue.message;
    }
  }
  return {
    error: "Validation failed. Please check the highlighted fields.",
    fields,
  };
}

export function handleApiError(err: unknown) {
  const message = err instanceof Error ? err.message : "Unexpected server error";
  const status = message.toLowerCase().includes("not found")
    ? 404
    : message.toLowerCase().includes("frozen") || message.toLowerCase().includes("required")
      ? 400
      : 500;
  return NextResponse.json({ error: message }, { status });
}
