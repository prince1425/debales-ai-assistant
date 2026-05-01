import { z } from "zod";

export const objectIdString = z
  .string()
  .regex(/^[a-f0-9]{24}$/i, "Invalid ObjectId");

export const RoleSchema = z.enum(["admin", "member"]);

export const ProjectInputSchema = z.object({
  slug: z
    .string()
    .min(2)
    .max(40)
    .regex(/^[a-z0-9-]+$/, "lowercase, digits, dashes only"),
  name: z.string().min(1).max(120),
  namespace: z.string().min(1).max(40),
  description: z.string().max(500).optional(),
});
export type ProjectInput = z.infer<typeof ProjectInputSchema>;

export const IntegrationTypeSchema = z.enum(["shopify", "crm"]);
export const IntegrationToggleInputSchema = z.object({
  type: IntegrationTypeSchema,
  enabled: z.boolean(),
});
export type IntegrationToggleInput = z.infer<typeof IntegrationToggleInputSchema>;

export const NewConversationInputSchema = z.object({
  productInstanceId: objectIdString,
  title: z.string().max(200).optional(),
});
export type NewConversationInput = z.infer<typeof NewConversationInputSchema>;

export const SendMessageInputSchema = z.object({
  conversationId: objectIdString,
  content: z.string().min(1).max(4000),
});
export type SendMessageInput = z.infer<typeof SendMessageInputSchema>;

export const LoginAsInputSchema = z.object({
  userId: objectIdString,
});
export type LoginAsInput = z.infer<typeof LoginAsInputSchema>;

export const WidgetSchema = z.object({
  id: z.string(),
  type: z.enum([
    "stat",
    "list",
    "chart-bar",
    "chart-line",
    "table",
    "markdown",
    "integration-status",
  ]),
  title: z.string(),
  props: z.record(z.any()).default({}),
  width: z.enum(["sm", "md", "lg", "full"]).default("md"),
});
export type WidgetConfig = z.infer<typeof WidgetSchema>;

export const SectionSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string().default(""),
  widgets: z.array(WidgetSchema).default([]),
});
export type SectionConfig = z.infer<typeof SectionSchema>;

export const DashboardConfigSchema = z.object({
  projectId: objectIdString,
  title: z.string().default("Admin Dashboard"),
  sections: z.array(SectionSchema).default([]),
  version: z.number().int().positive().default(1),
});
export type DashboardConfigInput = z.infer<typeof DashboardConfigSchema>;
