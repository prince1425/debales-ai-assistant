import { cookies } from "next/headers";
import { connectDB } from "@/lib/db/mongoose";
import { User } from "@/lib/db/models";
import { UnauthorizedError } from "./errors";
import type { AccessUser } from "./rules";

const COOKIE = process.env.AUTH_COOKIE_NAME || "debales_uid";

export async function getCurrentUser(): Promise<AccessUser> {
  const c = cookies().get(COOKIE);
  if (!c?.value) throw new UnauthorizedError("Not logged in");
  await connectDB();
  const u = await User.findById(c.value).lean<{ _id: unknown; memberships: { projectId: unknown; role: "admin" | "member" }[] } | null>();
  if (!u) throw new UnauthorizedError("Invalid session");
  return {
    _id: String(u._id),
    memberships: (u.memberships || []).map((m) => ({
      projectId: String(m.projectId),
      role: m.role,
    })),
  };
}

export async function tryGetCurrentUser(): Promise<AccessUser | null> {
  try {
    return await getCurrentUser();
  } catch {
    return null;
  }
}

export function setSessionCookie(userId: string) {
  cookies().set(COOKIE, userId, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export function clearSessionCookie() {
  cookies().delete(COOKIE);
}
