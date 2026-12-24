import { NextRequest, NextResponse } from "next/server";
import { signupSchema } from "@/lib/auth";
import { registerUserAccount } from "@/lib/auth-server";
import { formatZodError } from "@/lib/api-helpers";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = signupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(formatZodError(parsed.error), { status: 400 });
    }
    const user = await registerUserAccount(parsed.data);
    return NextResponse.json({ user }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not create account";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
