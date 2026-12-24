import { NextResponse } from "next/server";
import { getAdminOverview } from "@/lib/db/repositories";
import { handleApiError } from "@/lib/api-helpers";

export async function GET() {
  try {
    const overview = await getAdminOverview();
    return NextResponse.json(overview);
  } catch (err) {
    return handleApiError(err);
  }
}
