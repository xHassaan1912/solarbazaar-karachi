import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { updateSellerCertification } from "@/lib/db/repositories";
import { formatZodError, handleApiError, parsePositiveIntId } from "@/lib/api-helpers";

const verifySchema = z.object({
  status: z.enum(["verified", "pending", "suspended"]),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: rawId } = await context.params;
    const id = parsePositiveIntId(rawId);
    if (!id) {
      return NextResponse.json({ error: "Invalid seller ID" }, { status: 400 });
    }
    const body = await request.json();
    const parsed = verifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(formatZodError(parsed.error), { status: 400 });
    }
    const seller = await updateSellerCertification(id, parsed.data.status);
    if (!seller) {
      return NextResponse.json({ error: "Seller not found" }, { status: 404 });
    }
    return NextResponse.json({ seller });
  } catch (err) {
    return handleApiError(err);
  }
}
