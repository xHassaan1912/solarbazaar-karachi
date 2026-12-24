import { NextRequest, NextResponse } from "next/server";
import { getSellerWithDetails } from "@/lib/db/repositories";
import {
  handleApiError,
  parsePositiveIntId,
  sanitizePublicSeller,
  sanitizePublicSystem,
} from "@/lib/api-helpers";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: rawId } = await context.params;
    const id = parsePositiveIntId(rawId);
    if (!id) {
      return NextResponse.json({ error: "Invalid seller ID" }, { status: 400 });
    }
    const details = await getSellerWithDetails(id);
    if (!details) {
      return NextResponse.json({ error: "Seller not found" }, { status: 404 });
    }
    return NextResponse.json({
      seller: sanitizePublicSeller(details.seller),
      systems: details.systems.map(sanitizePublicSystem),
      reviews: details.reviews,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
