import { NextRequest, NextResponse } from "next/server";
import { getSellerWithDetails, getSystemById } from "@/lib/db/repositories";
import { handleApiError, parsePositiveIntId, sanitizePublicSystem } from "@/lib/api-helpers";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: rawId } = await context.params;
    const id = parsePositiveIntId(rawId);
    if (!id) {
      return NextResponse.json({ error: "Invalid system ID" }, { status: 400 });
    }
    const system = await getSystemById(id);
    if (!system) {
      return NextResponse.json({ error: "Solar system not found" }, { status: 404 });
    }
    const sellerDetails = await getSellerWithDetails(system.seller_id);
    return NextResponse.json({
      system: sanitizePublicSystem(system),
      reviews: sellerDetails?.reviews ?? [],
    });
  } catch (err) {
    return handleApiError(err);
  }
}
