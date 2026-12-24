import { NextRequest, NextResponse } from "next/server";
import { createRequirement, listRequirementsWithProposals } from "@/lib/db/repositories";
import { requirementSchema } from "@/lib/validation";
import { formatZodError, handleApiError } from "@/lib/api-helpers";

export async function GET() {
  try {
    const requirements = await listRequirementsWithProposals();
    return NextResponse.json({ requirements });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = requirementSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(formatZodError(parsed.error), { status: 400 });
    }
    const created = await createRequirement(parsed.data);
    return NextResponse.json({ id: created.id }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
