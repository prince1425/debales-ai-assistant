import { redirect, notFound } from "next/navigation";
import { getCurrentUser } from "@/lib/access/session";
import { getProjectBySlug } from "@/lib/services/projects";
import { canOpenAdminDashboard } from "@/lib/access/rules";
import { NotFoundError } from "@/lib/access/errors";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export default async function AdminDashboardPage({
  params,
}: {
  params: { slug: string };
}) {
  let user;
  try {
    user = await getCurrentUser();
  } catch {
    redirect("/login");
  }
  let project;
  try {
    project = await getProjectBySlug(user, params.slug);
  } catch (e) {
    if (e instanceof NotFoundError) notFound();
    throw e;
  }
  // Server-enforced authorization: only admins reach this page.
  if (!canOpenAdminDashboard(user, project._id)) {
    redirect(`/projects/${params.slug}`);
  }
  return <AdminDashboardClient slug={params.slug} />;
}
