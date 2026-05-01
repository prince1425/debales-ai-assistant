"use client";
import { useDashboard } from "@/hooks/useDashboard";
import { WidgetRenderer } from "./WidgetRenderer";
import { IntegrationsPanel } from "./IntegrationsPanel";
import { useProject } from "@/hooks/useProjects";

export function AdminDashboardClient({ slug }: { slug: string }) {
  const dash = useDashboard(slug);
  const proj = useProject(slug);

  if (dash.isLoading)
    return <div className="p-8 text-sm text-slate-500">Loading dashboard…</div>;
  if (dash.isError)
    return (
      <div className="p-8 text-sm text-red-500">
        {(dash.error as Error).message}
      </div>
    );
  if (!dash.data) return null;

  const { config, data, project } = dash.data;

  return (
    <main className="p-8 space-y-8" data-testid="admin-dashboard">
      <header>
        <p className="text-xs uppercase tracking-wide text-slate-500">
          {project.name} · admin
        </p>
        <h1 className="text-3xl font-semibold">{config.title}</h1>
        <p className="text-xs text-slate-400 mt-1">
          Config v{config.version} · last edited{" "}
          {new Date(config.updatedAt).toLocaleString()} · this page is rendered
          from MongoDB
        </p>
      </header>

      {config.sections.length === 0 && (
        <p className="text-sm text-amber-600">
          No sections in dashboard config. Edit the{" "}
          <code>dashboardconfigs</code> document for this project.
        </p>
      )}

      {config.sections.map((section) => (
        <section
          key={section.id}
          data-testid={`section-${section.id}`}
          className="space-y-3"
        >
          <div>
            <h2 className="text-lg font-semibold">{section.title}</h2>
            {section.description && (
              <p className="text-sm text-slate-500">{section.description}</p>
            )}
          </div>
          <div className="grid grid-cols-12 gap-4">
            {section.widgets.map((w) => (
              <div
                key={w.id}
                data-testid={`widget-${w.id}`}
                className={widthClass(w.width)}
              >
                <WidgetRenderer widget={w} data={data} />
              </div>
            ))}
          </div>
        </section>
      ))}

      {proj.data && (
        <section className="space-y-3">
          <div>
            <h2 className="text-lg font-semibold">Integration toggles</h2>
            <p className="text-sm text-slate-500">
              Per product instance. Toggle and watch the chat behavior + dashboard
              widgets update.
            </p>
          </div>
          <IntegrationsPanel
            slug={slug}
            instances={proj.data.instances}
          />
        </section>
      )}
    </main>
  );
}

function widthClass(w: string) {
  switch (w) {
    case "sm":
      return "col-span-12 sm:col-span-3";
    case "md":
      return "col-span-12 sm:col-span-6";
    case "lg":
      return "col-span-12 sm:col-span-8";
    case "full":
    default:
      return "col-span-12";
  }
}
