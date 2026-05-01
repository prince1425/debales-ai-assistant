import { NextRequest, NextResponse } from "next/server";
import { LoginAsInputSchema } from "@/lib/zod/schemas";
import { loginAs, listSeedUsers } from "@/lib/services/auth";
import { setSessionCookie, clearSessionCookie } from "@/lib/access/session";
import { jsonError } from "@/lib/api/handler";

export async function GET() {
  try {
    const users = await listSeedUsers();
    return NextResponse.json({ users });
  } catch (e) {
    return jsonError(e);
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = LoginAsInputSchema.parse(await req.json());
    const user = await loginAs(body.userId);
    setSessionCookie(user._id);
    return NextResponse.json({ user });
  } catch (e) {
    return jsonError(e);
  }
}

export async function DELETE() {
  clearSessionCookie();
  return NextResponse.json({ ok: true });
}
