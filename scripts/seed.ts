/**
 * Seed script. Idempotent — clears the seeded collections then re-inserts.
 *
 * Usage:
 *   MONGODB_URI=mongodb://localhost:27017/debales_ai npm run seed
 */
import "dotenv/config";
import mongoose from "mongoose";
import {
  Project,
  User,
  ProductInstance,
  Conversation,
  Message,
  DashboardConfig,
} from "../src/lib/db/models";

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI not set");
  await mongoose.connect(uri);
  console.log("Connected:", uri);

  await Promise.all([
    Project.deleteMany({}),
    User.deleteMany({}),
    ProductInstance.deleteMany({}),
    Conversation.deleteMany({}),
    Message.deleteMany({}),
    DashboardConfig.deleteMany({}),
  ]);

  // Two tenants.
  const acme = await Project.create({
    slug: "acme",
    namespace: "acme",
    name: "Acme Corp",
    description: "Demo tenant — sales-focused integrations enabled.",
  });
  const globex = await Project.create({
    slug: "globex",
    namespace: "globex",
    name: "Globex Inc",
    description: "Second tenant — to prove isolation.",
  });

  // Users with cross-tenant memberships.
  const alice = await User.create({
    email: "alice@acme.test",
    name: "Alice (Acme admin)",
    memberships: [{ projectId: acme._id, role: "admin" }],
  });
  const bob = await User.create({
    email: "bob@acme.test",
    name: "Bob (Acme member)",
    memberships: [{ projectId: acme._id, role: "member" }],
  });
  const carol = await User.create({
    email: "carol@globex.test",
    name: "Carol (Globex admin + Acme member)",
    memberships: [
      { projectId: globex._id, role: "admin" },
      { projectId: acme._id, role: "member" },
    ],
  });

  // Product instances.
  const acmeSales = await ProductInstance.create({
    projectId: acme._id,
    namespace: "acme",
    productType: "ai-sales-assistant",
    displayName: "Acme Sales Assistant",
    integrations: [
      { type: "shopify", enabled: true, config: {} },
      { type: "crm", enabled: true, config: {} },
    ],
  });
  const acmeSupport = await ProductInstance.create({
    projectId: acme._id,
    namespace: "acme",
    productType: "ai-support-assistant",
    displayName: "Acme Support Assistant",
    integrations: [
      { type: "shopify", enabled: false, config: {} },
      { type: "crm", enabled: true, config: {} },
    ],
  });
  await ProductInstance.create({
    projectId: globex._id,
    namespace: "globex",
    productType: "ai-sales-assistant",
    displayName: "Globex Sales Assistant",
    integrations: [{ type: "crm", enabled: true, config: {} }],
  });

  // Seed one conversation + a couple messages so the dashboard has data.
  const conv = await Conversation.create({
    projectId: acme._id,
    productInstanceId: acmeSales._id,
    userId: alice._id,
    title: "Welcome to Acme Sales",
  });
  await Message.insertMany([
    {
      conversationId: conv._id,
      projectId: acme._id,
      productInstanceId: acmeSales._id,
      role: "user",
      content: "How are recent orders looking?",
    },
    {
      conversationId: conv._id,
      projectId: acme._id,
      productInstanceId: acmeSales._id,
      role: "assistant",
      content:
        "(seeded) Looks like four recent orders, mostly paid — one refund. Want details?",
      steps: [
        { label: "analyzing", detail: "checking integrations" },
        { label: "calling integration", detail: "Shopify orders" },
      ],
    },
  ]);

  // Acme dashboard config — the headline config-driven document.
  await DashboardConfig.create({
    projectId: acme._id,
    title: "Acme — Admin Overview",
    sections: [
      {
        id: "kpis",
        title: "Key metrics",
        description: "High-level counts from MongoDB.",
        widgets: [
          {
            id: "kpi-conv",
            type: "stat",
            title: "Conversations",
            props: { dataSource: "conversationCount" },
            width: "sm",
          },
          {
            id: "kpi-msg",
            type: "stat",
            title: "Messages",
            props: { dataSource: "messageCount" },
            width: "sm",
          },
          {
            id: "kpi-pi",
            type: "stat",
            title: "Product instances",
            props: { dataSource: "productInstanceCount" },
            width: "sm",
          },
          {
            id: "trend-bar",
            type: "chart-bar",
            title: "Messages per day (7d)",
            props: { dataSource: "messagesPerDay" },
            width: "lg",
          },
        ],
      },
      {
        id: "activity",
        title: "Activity",
        widgets: [
          {
            id: "recent",
            type: "list",
            title: "Recent messages",
            props: { dataSource: "recentMessages", limit: 5 },
            width: "md",
          },
          {
            id: "integrations",
            type: "integration-status",
            title: "Integrations by instance",
            props: {},
            width: "md",
          },
        ],
      },
      {
        id: "data",
        title: "Mock integration data",
        widgets: [
          {
            id: "orders-table",
            type: "table",
            title: "Shopify orders",
            props: { dataSource: "shopifyOrders" },
            width: "full",
          },
          {
            id: "crm-table",
            type: "table",
            title: "CRM contacts",
            props: { dataSource: "crmContacts" },
            width: "full",
          },
        ],
      },
      {
        id: "notes",
        title: "Operator notes",
        widgets: [
          {
            id: "note",
            type: "markdown",
            title: "How to change this dashboard",
            props: {
              text:
                "Edit the dashboardconfigs document for this project in MongoDB.\n\n" +
                "Change a widget's `type`, reorder them, or add new sections — the page re-renders without code changes.",
            },
            width: "full",
          },
        ],
      },
    ],
  });

  // Minimal Globex dashboard.
  await DashboardConfig.create({
    projectId: globex._id,
    title: "Globex — Admin",
    sections: [
      {
        id: "kpis",
        title: "Counts",
        widgets: [
          {
            id: "kpi-conv",
            type: "stat",
            title: "Conversations",
            props: { dataSource: "conversationCount" },
            width: "sm",
          },
          {
            id: "kpi-msg",
            type: "stat",
            title: "Messages",
            props: { dataSource: "messageCount" },
            width: "sm",
          },
        ],
      },
    ],
  });

  console.log("Seed complete.");
  console.log("Users (login as):");
  console.log(" - alice@acme.test       (admin of acme)");
  console.log(" - bob@acme.test         (member of acme)");
  console.log(" - carol@globex.test     (admin of globex, member of acme)");

  await mongoose.disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
