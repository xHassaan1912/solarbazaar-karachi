import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { advanceOrderMilestone } from "@/lib/db/repositories";
import { formatZodError, handleApiError, parsePositiveIntId } from "@/lib/api-helpers";

const milestonePatchSchema = z.object({
  action: z.enum([
    "schedule_visit",
    "verify_hardware",
    "complete_installation",
    "confirm_handover",
  ]),
  visitDate: z.string().trim().optional(),
  technicianName: z.string().trim().optional(),
  technicianCnicLast4: z.string().trim().optional(),
  panelSerialNo: z.string().trim().optional(),
  inverterSerialNo: z.string().trim().optional(),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: rawId } = await context.params;
    const id = parsePositiveIntId(rawId);
    if (!id) {
      return NextResponse.json({ error: "Invalid order ID" }, { status: 400 });
    }
    const body = await request.json();
    const parsed = milestonePatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(formatZodError(parsed.error), { status: 400 });
    }
    const order = await advanceOrderMilestone(id, parsed.data);
    return NextResponse.json({ order });
  } catch (err) {
    return handleApiError(err);
  }
}
