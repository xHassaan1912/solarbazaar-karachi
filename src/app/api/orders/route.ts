import { NextRequest, NextResponse } from "next/server";
import { createDirectOrder, listOrders } from "@/lib/db/repositories";
import { orderCreateSchema } from "@/lib/validation";
import { formatZodError, handleApiError } from "@/lib/api-helpers";

export async function GET() {
  try {
    const orders = await listOrders();
    return NextResponse.json({ orders });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = orderCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(formatZodError(parsed.error), { status: 400 });
    }
    const order = await createDirectOrder(parsed.data);
    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
