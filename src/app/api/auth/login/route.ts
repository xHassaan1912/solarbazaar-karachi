import { NextRequest, NextResponse } from "next/server";
import { loginSchema } from "@/lib/auth";
import { authenticateUser } from "@/lib/auth-server";
import { formatZodError } from "@/lib/api-helpers";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(formatZodError(parsed.error), { status: 400 });
    }
    const user = await authenticateUser(parsed.data.email, parsed.data.password);
    return NextResponse.json({ user });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid email or password";
    return NextResponse.json({ error: message }, { status: 401 });
  }
}
