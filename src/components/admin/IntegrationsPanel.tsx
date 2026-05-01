"use client";
import type { ProductInstanceSummary } from "@/hooks/useProjects";
import { useToggleIntegration } from "@/hooks/useIntegrations";

export function IntegrationsPanel({
  slug,
  instances,
}: {
  slug: string;
  instances: ProductInstanceSummary[];
}) {
  return (
    <div className="grid sm:grid-cols-2 gap-3">
      {instances.map((pi) => (
        <InstanceToggles key={pi._id} slug={slug} pi={pi} />
      ))}
    </div>
  );
}

function InstanceToggles({
  slug,
  pi,
}: {
  slug: string;
  pi: ProductInstanceSummary;
}) {
  const toggle = useToggleIntegration(pi._id, slug);
  const types: ("shopify" | "crm")[] = ["shopify", "crm"];
  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 bg-white dark:bg-slate-900">
      <div className="font-medium">{pi.displayName}</div>
      <div className="text-xs text-slate-500 mb-3">{pi.productType}</div>
      <ul className="space-y-2">
        {types.map((t) => {
          const cur = pi.integrations.find((i) => i.type === t);
          const enabled = !!cur?.enabled;
          return (
            <li key={t} className="flex items-center justify-between text-sm">
              <span className="capitalize">{t}</span>
              <button
                data-testid={`toggle-${pi._id}-${t}`}
                disabled={toggle.isPending}
                onClick={() => toggle.mutate({ type: t, enabled: !enabled })}
                className={`px-3 py-1 rounded-md text-xs ${
                  enabled
                    ? "bg-emerald-500 text-white"
                    : "bg-slate-200 text-slate-700"
                } disabled:opacity-50`}
              >
                {enabled ? "ON" : "OFF"}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
