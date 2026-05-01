import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { getCurrentUser } from "@/lib/access/session";
import { getProjectBySlug, listProductInstances } from "@/lib/services/projects";
import { canOpenAdminDashboard } from "@/lib/access/rules";
import { ForbiddenError, NotFoundError } from "@/lib/access/errors";

export default async function ProjectShellLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { slug: string };
}) {
  let user;
  try {
    user = await getCurrentUser();
  } catch {
    redirect("/login");
  }
  let project;
  let instances;
  try {
    project = await getProjectBySlug(user, params.slug);
    instances = await listProductInstances(user, project._id);
  } catch (e) {
    if (e instanceof NotFoundError) notFound();
    if (e instanceof ForbiddenError) redirect("/projects");
    throw e;
  }

  const showAdmin = canOpenAdminDashboard(user, project._id);

  return (
    <div className="min-h-screen flex" data-testid="project-shell">
      <aside
        className="w-64 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col"
        data-testid="project-sidebar"
      >
        <Link href="/projects" className="text-xs text-slate-500 hover:underline">
          ← All projects
        </Link>
        <h2 className="mt-2 font-semibold">{project.name}</h2>
        <p className="text-xs text-slate-500">/{project.slug}</p>
        <nav className="mt-6 space-y-1 text-sm">
          <div className="text-xs uppercase tracking-wide text-slate-400 mt-4 mb-1">
            Products
          </div>
          {instances.map((pi) => (
            <Link
              key={pi._id}
              href={`/projects/${project.slug}/p/${pi._id}`}
              className="block px-2 py-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {pi.displayName}
              <span className="block text-[10px] text-slate-400">
                {pi.productType}
              </span>
            </Link>
          ))}
          {showAdmin && (
            <>
              <div className="text-xs uppercase tracking-wide text-slate-400 mt-4 mb-1">
                Admin
              </div>
              <Link
                href={`/projects/${project.slug}/admin`}
                className="block px-2 py-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
                data-testid="nav-admin"
              >
                Dashboard
              </Link>
            </>
          )}
        </nav>
        <div className="mt-auto pt-6 text-xs text-slate-500">
          <Link href="/login" className="hover:underline">
            Switch user →
          </Link>
        </div>
      </aside>
      <section className="flex-1 min-w-0">{children}</section>
    </div>
  );
}
