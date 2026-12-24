import { NextRequest, NextResponse } from "next/server";
import { acceptProposalIntoOrder } from "@/lib/db/repositories";
import { handleApiError, parsePositiveIntId } from "@/lib/api-helpers";

export async function POST(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: rawId } = await context.params;
    const id = parsePositiveIntId(rawId);
    if (!id) {
      return NextResponse.json({ error: "Invalid proposal ID" }, { status: 400 });
    }
    const order = await acceptProposalIntoOrder(id);
    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
