import { NextRequest, NextResponse } from "next/server";
import { createSystem, listSystems } from "@/lib/db/repositories";
import { systemCreateSchema } from "@/lib/validation";
import { formatZodError, handleApiError, sanitizePublicSystem } from "@/lib/api-helpers";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const segment = searchParams.get("segment") ?? undefined;
    const systemType = searchParams.get("systemType") ?? undefined;
    const karachiArea = searchParams.get("karachiArea") ?? undefined;
    const maxBudgetRaw = searchParams.get("maxBudgetPkr");
    const minKwRaw = searchParams.get("minKw");
    const certifiedOnlyParam = searchParams.get("certifiedOnly");

    const systems = await listSystems({
      segment,
      systemType,
      karachiArea,
      maxBudgetPkr: maxBudgetRaw ? Number(maxBudgetRaw) : undefined,
      minKw: minKwRaw ? Number(minKwRaw) : undefined,
      certifiedOnly: certifiedOnlyParam === "false" ? false : true,
    });

    return NextResponse.json({
      systems: systems.map(sanitizePublicSystem),
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = systemCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(formatZodError(parsed.error), { status: 400 });
    }
    const created = await createSystem(parsed.data);
    return NextResponse.json({ id: created.id }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
