import { connectDB } from "@/lib/db/mongoose";
import { ProductInstance } from "@/lib/db/models";
import {
  canToggleIntegrations,
  canOpenProject,
  type AccessUser,
} from "@/lib/access/rules";
import { ForbiddenError, NotFoundError } from "@/lib/access/errors";

export async function setIntegrationToggle(
  user: AccessUser,
  productInstanceId: string,
  type: "shopify" | "crm",
  enabled: boolean
) {
  await connectDB();
  const pi = await ProductInstance.findById(productInstanceId);
  if (!pi) throw new NotFoundError("Product instance not found");
  if (!canToggleIntegrations(user, String(pi.projectId))) throw new ForbiddenError();
  const existing = pi.integrations.find((i) => i.type === type);
  if (existing) {
    existing.enabled = enabled;
  } else {
    pi.integrations.push({ type, enabled, config: {} });
  }
  await pi.save();
  return pi.integrations;
}

export async function getEnabledIntegrations(
  user: AccessUser,
  productInstanceId: string
): Promise<("shopify" | "crm")[]> {
  await connectDB();
  const pi = await ProductInstance.findById(productInstanceId).lean<{
    projectId: unknown;
    integrations: { type: "shopify" | "crm"; enabled: boolean }[];
  } | null>();
  if (!pi) throw new NotFoundError("Product instance not found");
  if (!canOpenProject(user, String(pi.projectId))) throw new ForbiddenError();
  return (pi.integrations || []).filter((i) => i.enabled).map((i) => i.type);
}
