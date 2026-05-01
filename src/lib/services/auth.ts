import { connectDB } from "@/lib/db/mongoose";
import { User } from "@/lib/db/models";
import { NotFoundError } from "@/lib/access/errors";

export async function listSeedUsers() {
  await connectDB();
  const users = await User.find({}).lean();
  return users.map((u) => ({
    _id: String(u._id),
    email: u.email,
    name: u.name,
    memberships: (u.memberships || []).map((m) => ({
      projectId: String(m.projectId),
      role: m.role,
    })),
  }));
}

export async function loginAs(userId: string) {
  await connectDB();
  const u = await User.findById(userId).lean();
  if (!u) throw new NotFoundError("User not found");
  return { _id: String(u._id), email: u.email, name: u.name };
}
