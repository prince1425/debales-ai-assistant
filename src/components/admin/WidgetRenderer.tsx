"use client";
import type { WidgetConfig } from "@/lib/zod/schemas";
import type { DashboardData } from "@/hooks/useDashboard";

/**
 * Maps a config entry → component.
 * Editing the MongoDB document changes which widgets render and in what order.
 *
 * Supported widget types:
 *  - stat:                { dataSource: "conversationCount" | "messageCount" | "productInstanceCount" }
 *  - list:                { dataSource: "recentMessages" | "crmContacts", limit?: number }
 *  - chart-bar:           { dataSource: "messagesPerDay" }
 *  - chart-line:          { dataSource: "messagesPerDay" }
 *  - table:               { dataSource: "shopifyOrders" | "crmContacts" }
 *  - markdown:            { text: string }
 *  - integration-status:  {}
 */
export function WidgetRenderer({
  widget,
  data,
}: {
  widget: WidgetConfig;
  data: DashboardData;
}) {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 h-full">
      <h3 className="text-sm font-medium text-slate-500 mb-2">{widget.title}</h3>
      <Body widget={widget} data={data} />
    </div>
  );
}

function Body({ widget, data }: { widget: WidgetConfig; data: DashboardData }) {
  const props = widget.props || {};
  switch (widget.type) {
    case "stat": {
      const key = String(props.dataSource || "");
      const value =
        key === "conversationCount"
          ? data.conversationCount
          : key === "messageCount"
          ? data.messageCount
          : key === "productInstanceCount"
          ? data.productInstanceCount
          : "—";
      return <div className="text-3xl font-bold">{value}</div>;
    }
    case "list": {
      const key = String(props.dataSource || "");
      const limit = Number(props.limit ?? 5);
      if (key === "recentMessages") {
        return (
          <ul className="text-sm space-y-2">
            {data.recentMessages.slice(0, limit).map((m) => (
              <li key={m._id} className="flex gap-2">
                <span className="text-[10px] uppercase text-slate-400 w-16 shrink-0">
                  {m.role}
                </span>
                <span className="truncate">{m.content}</span>
              </li>
            ))}
            {data.recentMessages.length === 0 && (
              <li className="text-slate-400">No messages yet.</li>
            )}
          </ul>
        );
      }
      if (key === "crmContacts") {
        return (
          <ul className="text-sm space-y-1">
            {data.crmContacts.slice(0, limit).map((c) => (
              <li key={c.id}>
                <span className="font-medium">{c.name}</span>{" "}
                <span className="text-slate-400">— {c.stage}</span>
              </li>
            ))}
          </ul>
        );
      }
      return <p className="text-xs text-slate-400">Unknown list dataSource.</p>;
    }
    case "chart-bar":
      return <BarChart series={data.messagesPerDay} />;
    case "chart-line":
      return <LineChart series={data.messagesPerDay} />;
    case "table": {
      const key = String(props.dataSource || "");
      if (key === "shopifyOrders") {
        return (
          <table className="w-full text-sm">
            <thead className="text-xs text-slate-400">
              <tr>
                <th className="text-left">Order</th>
                <th className="text-left">Customer</th>
                <th className="text-right">Total</th>
                <th className="text-left pl-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {data.shopifyOrders.map((o) => (
                <tr
                  key={o.id}
                  className="border-t border-slate-100 dark:border-slate-800"
                >
                  <td>{o.id}</td>
                  <td>{o.customer}</td>
                  <td className="text-right">${o.total.toFixed(2)}</td>
                  <td className="pl-2">{o.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        );
      }
      if (key === "crmContacts") {
        return (
          <table className="w-full text-sm">
            <thead className="text-xs text-slate-400">
              <tr>
                <th className="text-left">Name</th>
                <th className="text-left">Email</th>
                <th className="text-left">Stage</th>
                <th className="text-left">Last touch</th>
              </tr>
            </thead>
            <tbody>
              {data.crmContacts.map((c) => (
                <tr
                  key={c.id}
                  className="border-t border-slate-100 dark:border-slate-800"
                >
                  <td>{c.name}</td>
                  <td>{c.email}</td>
                  <td>{c.stage}</td>
                  <td>{c.lastTouch}</td>
                </tr>
              ))}
            </tbody>
          </table>
        );
      }
      return <p className="text-xs text-slate-400">Unknown table dataSource.</p>;
    }
    case "markdown":
      return (
        <p className="text-sm whitespace-pre-wrap text-slate-700 dark:text-slate-300">
          {String(props.text ?? "")}
        </p>
      );
    case "integration-status":
      return (
        <ul className="text-sm space-y-2">
          {data.integrationsByInstance.map((g) => (
            <li key={g.name}>
              <div className="font-medium">{g.name}</div>
              <div className="flex gap-2 mt-1 flex-wrap">
                {g.integrations.length === 0 && (
                  <span className="text-xs text-slate-400">none</span>
                )}
                {g.integrations.map((i) => (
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
      );
    default:
      return (
        <p className="text-xs text-red-500">
          Unknown widget type: {widget.type}
        </p>
      );
  }
}

function BarChart({ series }: { series: { day: string; count: number }[] }) {
  const max = Math.max(1, ...series.map((s) => s.count));
  return (
    <div className="flex items-end gap-1 h-32">
      {series.map((s) => (
        <div key={s.day} className="flex-1 flex flex-col items-center gap-1">
          <div
            className="w-full bg-brand/70 rounded-t"
            style={{ height: `${(s.count / max) * 100}%`, minHeight: 2 }}
            title={`${s.day}: ${s.count}`}
          />
          <span className="text-[10px] text-slate-400">{s.day}</span>
        </div>
      ))}
    </div>
  );
}

function LineChart({ series }: { series: { day: string; count: number }[] }) {
  const max = Math.max(1, ...series.map((s) => s.count));
  const w = 280;
  const h = 100;
  const step = series.length > 1 ? w / (series.length - 1) : w;
  const points = series
    .map((s, i) => `${i * step},${h - (s.count / max) * h}`)
    .join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h + 16}`} className="w-full h-32">
      <polyline
        fill="none"
        stroke="currentColor"
        className="text-brand"
        strokeWidth="2"
        points={points}
      />
      {series.map((s, i) => (
        <text
          key={s.day}
          x={i * step}
          y={h + 12}
          fontSize="8"
          textAnchor="middle"
          className="fill-slate-400"
        >
          {s.day}
        </text>
      ))}
    </svg>
  );
}
