import { NextRequest, NextResponse } from "next/server";
import { listSellers, registerSeller } from "@/lib/db/repositories";
import { sellerRegistrationSchema } from "@/lib/validation";
import { formatZodError, handleApiError, sanitizePublicSeller } from "@/lib/api-helpers";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") ?? undefined;
    const sellers = await listSellers(status);
    return NextResponse.json({
      sellers: sellers.map(sanitizePublicSeller),
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = sellerRegistrationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(formatZodError(parsed.error), { status: 400 });
    }
    const seller = await registerSeller(parsed.data);
    return NextResponse.json({ seller: sanitizePublicSeller(seller) }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
