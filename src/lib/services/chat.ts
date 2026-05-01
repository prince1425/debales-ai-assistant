import { connectDB } from "@/lib/db/mongoose";
import { Conversation, Message, ProductInstance } from "@/lib/db/models";
import {
  canOpenProject,
  canSendMessageInProject,
  type AccessUser,
} from "@/lib/access/rules";
import { ForbiddenError, NotFoundError } from "@/lib/access/errors";
import { generate, type AIMessage } from "@/lib/ai/client";
import {
  fetchCRMContacts,
  fetchShopifyOrders,
  looksLikeCRMQuery,
  looksLikeOrderQuery,
} from "@/lib/integrations/mocks";

export async function listConversations(user: AccessUser, productInstanceId: string) {
  await connectDB();
  const pi = await ProductInstance.findById(productInstanceId).lean<{
    projectId: unknown;
  } | null>();
  if (!pi) throw new NotFoundError("Product instance not found");
  if (!canOpenProject(user, String(pi.projectId))) throw new ForbiddenError();
  const convs = await Conversation.find({
    productInstanceId,
    userId: user._id,
  })
    .sort({ updatedAt: -1 })
    .lean();
  return convs.map((c) => ({
    _id: String(c._id),
    title: c.title,
    productInstanceId: String(c.productInstanceId),
    projectId: String(c.projectId),
    updatedAt: c.updatedAt,
  }));
}

export async function createConversation(
  user: AccessUser,
  productInstanceId: string,
  title?: string
) {
  await connectDB();
  const pi = await ProductInstance.findById(productInstanceId).lean<{
    _id: unknown;
    projectId: unknown;
  } | null>();
  if (!pi) throw new NotFoundError("Product instance not found");
  if (!canOpenProject(user, String(pi.projectId))) throw new ForbiddenError();
  const conv = await Conversation.create({
    projectId: pi.projectId,
    productInstanceId: pi._id,
    userId: user._id,
    title: title || "New chat",
  });
  return {
    _id: String(conv._id),
    title: conv.title,
    projectId: String(conv.projectId),
    productInstanceId: String(conv.productInstanceId),
  };
}

export async function listMessages(user: AccessUser, conversationId: string) {
  await connectDB();
  const conv = await Conversation.findById(conversationId).lean<{
    _id: unknown;
    projectId: unknown;
    userId: unknown;
  } | null>();
  if (!conv) throw new NotFoundError("Conversation not found");
  if (!canOpenProject(user, String(conv.projectId))) throw new ForbiddenError();
  if (String(conv.userId) !== String(user._id)) throw new ForbiddenError();
  const msgs = await Message.find({ conversationId }).sort({ createdAt: 1 }).lean();
  return msgs.map((m) => ({
    _id: String(m._id),
    role: m.role,
    content: m.content,
    steps: m.steps,
    createdAt: m.createdAt,
  }));
}

interface SendResult {
  user: { _id: string; role: "user"; content: string; createdAt: Date };
  assistant: {
    _id: string;
    role: "assistant";
    content: string;
    steps: { label: string; detail: string }[];
    createdAt: Date;
  };
}

export async function sendMessage(
  user: AccessUser,
  conversationId: string,
  content: string
): Promise<SendResult> {
  await connectDB();
  const conv = await Conversation.findById(conversationId);
  if (!conv) throw new NotFoundError("Conversation not found");
  if (!canSendMessageInProject(user, String(conv.projectId))) throw new ForbiddenError();
  if (String(conv.userId) !== String(user._id)) throw new ForbiddenError();

  const pi = await ProductInstance.findById(conv.productInstanceId).lean<{
    displayName: string;
    productType: string;
    integrations: { type: "shopify" | "crm"; enabled: boolean }[];
  } | null>();
  if (!pi) throw new NotFoundError("Product instance gone");

  // Persist user message.
  const userMsg = await Message.create({
    conversationId: conv._id,
    projectId: conv.projectId,
    productInstanceId: conv.productInstanceId,
    role: "user",
    content,
  });

  // Service layer decides what context to gather + when to call AI.
  const enabled = (pi.integrations || []).filter((i) => i.enabled).map((i) => i.type);
  const steps: { label: string; detail: string }[] = [
    { label: "analyzing", detail: "Inspecting message and project integrations" },
  ];
  const systemParts: string[] = [
    `You are ${pi.displayName}, an AI assistant of type "${pi.productType}".`,
    "Be concise, helpful, and refer only to the data provided.",
  ];

  if (enabled.includes("shopify") && looksLikeOrderQuery(content)) {
    steps.push({
      label: "calling integration",
      detail: "Fetching recent Shopify orders",
    });
    const orders = fetchShopifyOrders();
    systemParts.push(
      `Recent Shopify orders (mock): ${JSON.stringify(orders)}`
    );
  }
  if (enabled.includes("crm") && looksLikeCRMQuery(content)) {
    steps.push({
      label: "calling integration",
      detail: "Fetching CRM contacts",
    });
    const contacts = fetchCRMContacts();
    systemParts.push(`CRM contacts (mock): ${JSON.stringify(contacts)}`);
  }

  // Recent history (last 10 messages, oldest-first).
  const history = await Message.find({ conversationId: conv._id })
    .sort({ createdAt: 1 })
    .limit(20)
    .lean();
  const aiMessages: AIMessage[] = [
    { role: "system", content: systemParts.join("\n") },
    ...history.map((h) => ({
      role: h.role as "user" | "assistant",
      content: h.content,
    })),
  ];

  steps.push({ label: "generating", detail: "Calling AI provider" });
  const ai = await generate(aiMessages);
  if (ai.fallback) {
    steps.push({ label: "fallback", detail: ai.fallback });
  }

  const assistantMsg = await Message.create({
    conversationId: conv._id,
    projectId: conv.projectId,
    productInstanceId: conv.productInstanceId,
    role: "assistant",
    content: ai.content,
    steps,
  });

  // Bump conversation updatedAt + first-message title.
  if (conv.title === "New chat") {
    conv.title = content.slice(0, 60);
  }
  await conv.save();

  return {
    user: {
      _id: String(userMsg._id),
      role: "user",
      content: userMsg.content,
      createdAt: userMsg.createdAt as Date,
    },
    assistant: {
      _id: String(assistantMsg._id),
      role: "assistant",
      content: assistantMsg.content,
      steps: assistantMsg.steps,
      createdAt: assistantMsg.createdAt as Date,
    },
  };
}
