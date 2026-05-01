import { NextResponse } from "next/server";
import { tryGetCurrentUser } from "@/lib/access/session";
import { connectDB } from "@/lib/db/mongoose";
import { User } from "@/lib/db/models";
import { jsonError } from "@/lib/api/handler";

export async function GET() {
  try {
    const u = await tryGetCurrentUser();
    if (!u) return NextResponse.json({ user: null });
    await connectDB();
    const full = await User.findById(u._id).lean();
    if (!full) return NextResponse.json({ user: null });
    return NextResponse.json({
      user: {
        _id: String(full._id),
        email: full.email,
        name: full.name,
        memberships: (full.memberships || []).map((m) => ({
          projectId: String(m.projectId),
          role: m.role,
        })),
      },
    });
  } catch (e) {
    return jsonError(e);
  }
}
