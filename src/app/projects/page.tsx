import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/access/session";
import { listProjectsForUser } from "@/lib/services/projects";

export default async function ProjectsPage() {
  let user;
  try {
    user = await getCurrentUser();
  } catch {
    redirect("/login");
  }
  const projects = await listProjectsForUser(user);

  return (
    <main className="max-w-3xl mx-auto p-8" data-testid="projects-page">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold">Your projects</h1>
        <form action="/api/auth/login-as" method="post">
          <Link
            href="/login"
            className="text-sm text-brand hover:underline"
          >
            Switch user
          </Link>
        </form>
      </div>
      {projects.length === 0 && (
        <p className="text-slate-500">No projects. Run the seed script.</p>
      )}
      <ul className="grid gap-3">
        {projects.map((p) => (
          <li
            key={p._id}
            className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between"
          >
            <div>
              <div className="font-medium">{p.name}</div>
              <div className="text-xs text-slate-500">
                /{p.slug} · namespace: {p.namespace} · role: {p.role}
              </div>
              {p.description && (
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                  {p.description}
                </p>
              )}
            </div>
            <div className="flex gap-2">
              <Link
                href={`/projects/${p.slug}`}
                className="px-3 py-1.5 text-sm rounded-md bg-brand text-white hover:bg-brand-dark"
              >
                Open
              </Link>
              {p.role === "admin" && (
                <Link
                  href={`/projects/${p.slug}/admin`}
                  className="px-3 py-1.5 text-sm rounded-md border border-slate-300 dark:border-slate-700"
                >
                  Admin
                </Link>
              )}
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
