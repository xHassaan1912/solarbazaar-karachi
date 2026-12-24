import { NextRequest, NextResponse } from "next/server";
import { fileProtectionClaim, listProtectionClaims } from "@/lib/db/repositories";
import { protectionClaimSchema } from "@/lib/validation";
import { formatZodError, handleApiError } from "@/lib/api-helpers";

export async function GET() {
  try {
    const claims = await listProtectionClaims();
    return NextResponse.json({ claims });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = protectionClaimSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(formatZodError(parsed.error), { status: 400 });
    }
    const result = await fileProtectionClaim(parsed.data);
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
