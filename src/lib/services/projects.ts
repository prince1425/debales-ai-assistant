import { connectDB } from "@/lib/db/mongoose";
import { Project, ProductInstance } from "@/lib/db/models";
import { canOpenProject, type AccessUser } from "@/lib/access/rules";
import { ForbiddenError, NotFoundError } from "@/lib/access/errors";

export async function listProjectsForUser(user: AccessUser) {
  await connectDB();
  const ids = user.memberships.map((m) => m.projectId);
  const projects = await Project.find({ _id: { $in: ids } }).lean();
  return projects.map((p) => ({
    _id: String(p._id),
    slug: p.slug,
    name: p.name,
    namespace: p.namespace,
    description: p.description,
    role: user.memberships.find((m) => String(m.projectId) === String(p._id))?.role,
  }));
}

export async function getProjectBySlug(user: AccessUser, slug: string) {
  await connectDB();
  const p = await Project.findOne({ slug }).lean<{ _id: unknown; slug: string; name: string; namespace: string; description: string } | null>();
  if (!p) throw new NotFoundError("Project not found");
  if (!canOpenProject(user, String(p._id))) throw new ForbiddenError();
  return {
    _id: String(p._id),
    slug: p.slug,
    name: p.name,
    namespace: p.namespace,
    description: p.description,
  };
}

export async function listProductInstances(user: AccessUser, projectId: string) {
  if (!canOpenProject(user, projectId)) throw new ForbiddenError();
  await connectDB();
  const items = await ProductInstance.find({ projectId }).lean();
  return items.map((x) => ({
    _id: String(x._id),
    projectId: String(x.projectId),
    namespace: x.namespace,
    productType: x.productType,
    displayName: x.displayName,
    integrations: x.integrations,
  }));
}
