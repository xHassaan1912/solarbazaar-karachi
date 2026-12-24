import { NextRequest, NextResponse } from "next/server";
import { submitProposal } from "@/lib/db/repositories";
import { proposalSchema } from "@/lib/validation";
import { formatZodError, handleApiError } from "@/lib/api-helpers";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = proposalSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(formatZodError(parsed.error), { status: 400 });
    }
    const created = await submitProposal(parsed.data);
    return NextResponse.json({ id: created.id }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
