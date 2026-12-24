import { NextRequest, NextResponse } from "next/server";
import { addReview } from "@/lib/db/repositories";
import { reviewSchema } from "@/lib/validation";
import { formatZodError, handleApiError } from "@/lib/api-helpers";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = reviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(formatZodError(parsed.error), { status: 400 });
    }
    const result = await addReview(parsed.data);
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
