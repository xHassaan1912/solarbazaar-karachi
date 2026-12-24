import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { resolveProtectionClaim } from "@/lib/db/repositories";
import { formatZodError, handleApiError, parsePositiveIntId } from "@/lib/api-helpers";

const claimResolveSchema = z.object({
  action: z.enum(["refund_buyer", "refund_and_suspend", "reassign_backup"]),
  adminNotes: z.string().trim().min(3, "Provide resolution notes"),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: rawId } = await context.params;
    const id = parsePositiveIntId(rawId);
    if (!id) {
      return NextResponse.json({ error: "Invalid claim ID" }, { status: 400 });
    }
    const body = await request.json();
    const parsed = claimResolveSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(formatZodError(parsed.error), { status: 400 });
    }
    const result = await resolveProtectionClaim(
      id,
      parsed.data.action,
      parsed.data.adminNotes
    );
    return NextResponse.json(result);
  } catch (err) {
    return handleApiError(err);
  }
}
