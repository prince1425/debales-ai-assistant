import { connectDB } from "@/lib/db/mongoose";
import {
  DashboardConfig,
  Conversation,
  Message,
  ProductInstance,
} from "@/lib/db/models";
import {
  canOpenAdminDashboard,
  canEditDashboardConfig,
  type AccessUser,
} from "@/lib/access/rules";
import { ForbiddenError, NotFoundError } from "@/lib/access/errors";
import {
  fetchCRMContacts,
  fetchShopifyOrders,
} from "@/lib/integrations/mocks";

export async function getDashboardConfig(user: AccessUser, projectId: string) {
  if (!canOpenAdminDashboard(user, projectId)) throw new ForbiddenError();
  await connectDB();
  const cfg = await DashboardConfig.findOne({ projectId }).lean();
  if (!cfg) throw new NotFoundError("Dashboard config not found");
  return {
    _id: String(cfg._id),
    projectId: String(cfg.projectId),
    title: cfg.title,
    sections: cfg.sections,
    version: cfg.version,
    updatedAt: cfg.updatedAt,
  };
}

export async function updateDashboardConfig(
  user: AccessUser,
  projectId: string,
  patch: { title?: string; sections?: unknown }
) {
  if (!canEditDashboardConfig(user, projectId)) throw new ForbiddenError();
  await connectDB();
  const cfg = await DashboardConfig.findOneAndUpdate(
    { projectId },
    { $set: patch, $inc: { version: 1 } },
    { new: true }
  ).lean();
  if (!cfg) throw new NotFoundError("Dashboard config not found");
  return cfg;
}

/**
 * Resolve dashboard widget data sources by key.
 * Widgets reference these keys via props.dataSource.
 */
export async function getWidgetData(user: AccessUser, projectId: string) {
  if (!canOpenAdminDashboard(user, projectId)) throw new ForbiddenError();
  await connectDB();

  const [convCount, msgCount, instances] = await Promise.all([
    Conversation.countDocuments({ projectId }),
    Message.countDocuments({ projectId }),
    ProductInstance.find({ projectId }).lean(),
  ]);

  const recent = await Message.find({ projectId })
    .sort({ createdAt: -1 })
    .limit(8)
    .lean();

  // Last-7-day message counts (oldest → newest).
  const now = new Date();
  const series: { day: string; count: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const day = new Date(now);
    day.setUTCHours(0, 0, 0, 0);
    day.setUTCDate(day.getUTCDate() - i);
    const next = new Date(day);
    next.setUTCDate(next.getUTCDate() + 1);
    const count = await Message.countDocuments({
      projectId,
      createdAt: { $gte: day, $lt: next },
    });
    series.push({ day: day.toISOString().slice(5, 10), count });
  }

  return {
    conversationCount: convCount,
    messageCount: msgCount,
    productInstanceCount: instances.length,
    integrationsByInstance: instances.map((i) => ({
      name: i.displayName,
      integrations: i.integrations,
    })),
    recentMessages: recent.map((m) => ({
      _id: String(m._id),
      role: m.role,
      content: m.content.slice(0, 140),
      createdAt: m.createdAt,
    })),
    messagesPerDay: series,
    shopifyOrders: fetchShopifyOrders(),
    crmContacts: fetchCRMContacts(),
  };
}
