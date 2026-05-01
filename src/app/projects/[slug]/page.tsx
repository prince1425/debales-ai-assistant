import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/access/session";
import { getProjectBySlug, listProductInstances } from "@/lib/services/projects";

export default async function ProjectHome({ params }: { params: { slug: string } }) {
  let user;
  try {
    user = await getCurrentUser();
  } catch {
    redirect("/login");
  }
  const project = await getProjectBySlug(user, params.slug);
  const instances = await listProductInstances(user, project._id);

  if (instances.length === 1) {
    redirect(`/projects/${project.slug}/p/${instances[0]._id}`);
  }

  return (
    <main className="p-8" data-testid="project-home">
      <h1 className="text-2xl font-semibold mb-4">{project.name}</h1>
      <p className="text-sm text-slate-500 mb-6">
        Pick a product instance to start chatting.
      </p>
      <ul className="grid sm:grid-cols-2 gap-3">
        {instances.map((pi) => (
          <li
            key={pi._id}
            className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 bg-white dark:bg-slate-900"
          >
            <Link
              href={`/projects/${project.slug}/p/${pi._id}`}
              className="font-medium hover:underline"
            >
              {pi.displayName}
            </Link>
            <div className="text-xs text-slate-500">{pi.productType}</div>
            <div className="mt-2 flex gap-1 flex-wrap">
              {pi.integrations.map((i) => (
                <span
                  key={i.type}
                  className={`text-[10px] uppercase px-2 py-0.5 rounded ${
                    i.enabled
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {i.type} {i.enabled ? "on" : "off"}
                </span>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
