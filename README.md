# Debales AI — Multi-tenant AI Assistant

Full Stack Internship Assignment for Debales AI.

A multi-tenant AI assistant product (Next.js App Router + MongoDB) with:

- Multi-tenant data model: `Project → ProductInstance → Conversation → Message`, scoped by user memberships.
- Layered backend: **Access (pure rules) → Services (business logic + DB) → Routes (thin) → Hooks (TanStack Query) → UI**.
- Real (controlled) AI: service layer decides when + how to call **Gemini** or **OpenRouter** (free tiers); falls back to a deterministic mock if no key or on rate-limit.
- Two integration simulations (`shopify`, `crm`) toggleable per product instance, persisted in MongoDB; chat behavior reflects the toggles.
- **Config-driven admin dashboard** — the page is rendered from a MongoDB document. Editing the document changes layout, sections, widgets, titles, ordering, and widget data sources without a code change.

---

## 1. Quick start (local)

```bash
# 1. Install
npm install

# 2. Configure env
cp .env.example .env
#   At minimum set MONGODB_URI. For real AI, also set GEMINI_API_KEY or
#   OPENROUTER_API_KEY and AI_PROVIDER.

# 3. Seed (creates 2 projects, 3 users, 3 product instances, 1 conversation,
#    and a config-driven dashboard for each project)
npm run seed

# 4. Run
npm run dev
# open http://localhost:3000 — pick a seeded user to "log in as"
```

Test the access rules + Zod schemas:

```bash
npm test
```

Type check:

```bash
npm run typecheck
```

---

## 2. Environment variables

| Var | Purpose |
| --- | --- |
| `MONGODB_URI` | Mongo connection string (e.g. `mongodb://localhost:27017/debales_ai`) |
| `AI_PROVIDER` | `gemini`, `openrouter`, or `mock` (default `mock`) |
| `GEMINI_API_KEY` | Required when `AI_PROVIDER=gemini` |
| `OPENROUTER_API_KEY` | Required when `AI_PROVIDER=openrouter` |
| `OPENROUTER_MODEL` | Default `meta-llama/llama-3.2-3b-instruct:free` |
| `AUTH_COOKIE_NAME` | Default `debales_uid` |

If no provider key is set the app uses a clearly-labelled mock; rate-limit (429) errors fall back to the mock and the fallback note is shown as a step on the assistant message.

---

## 3. Seeded users

| Email | Role |
| --- | --- |
| `alice@acme.test` | admin of `acme` |
| `bob@acme.test` | member of `acme` |
| `carol@globex.test` | admin of `globex`, member of `acme` |

Use them on the `/login` page (no password — pick the user button).

---

## 4. Architecture

```
src/
├── app/                       # Next.js App Router
│   ├── api/                   # Route handlers (THIN — call services + return JSON)
│   │   ├── auth/
│   │   ├── projects/[slug]/{,dashboard}/
│   │   ├── product-instances/[id]/{conversations,integrations}/
│   │   └── conversations/[id]/messages/
│   ├── login/page.tsx         # Pick a seeded user
│   ├── projects/page.tsx      # Tenant chooser
│   └── projects/[slug]/
│       ├── layout.tsx         # Product shell sidebar
│       ├── page.tsx           # Product instance picker
│       ├── p/[piId]/page.tsx  # Chat shell
│       └── admin/page.tsx     # Admin dashboard (config-driven)
├── components/
│   ├── chat/                  # Conventional React, not config-driven
│   └── admin/                 # Config-driven WidgetRenderer, IntegrationsPanel
├── hooks/                     # TanStack Query hooks (no direct DB)
└── lib/
    ├── access/                # PURE rules (rules.ts) + session + errors
    ├── ai/                    # Provider client (gemini/openrouter/mock)
    ├── api/                   # JSON error helper for routes
    ├── db/
    │   ├── mongoose.ts        # Cached connection
    │   └── models/            # Mongoose schemas
    ├── integrations/          # Mock Shopify + CRM data
    ├── services/              # Business logic — only layer that touches DB models
    └── zod/                   # Zod schemas (request validation)
```

### Layered enforcement

```
UI (React)
   ↓ calls
Hooks (TanStack Query) ───► fetch /api/...
                              ↓
                          Route handler (thin)
                              ↓ Zod parse + getCurrentUser()
                          Services ──► Access rules (pure) + Models
```

Route handlers never touch a Mongoose model directly — they call a service. Services always re-check authorization via the pure functions in `src/lib/access/rules.ts`. Tests cover those pure functions and the Zod schemas (no DB needed).

### Multi-tenant model

```
Project (tenant boundary, slug + namespace)
   └── ProductInstance (productType, namespace, integrations toggles)
         ├── Conversation (per user)
         │     └── Message
         └── DashboardConfig (1 per project, drives admin UI)

User
   └── memberships: [{ projectId, role: "admin" | "member" }]
```

Every service call requires `(user, projectId)` and uses `canOpenProject` / `canOpenAdminDashboard` / `canToggleIntegrations` to allow or deny. A user with no membership in a project is forbidden from any read or write to that project's data.

### Controlled AI flow

`src/lib/services/chat.ts → sendMessage`:

1. Persist user message.
2. Inspect the message + the product instance's enabled integrations.
3. If shopify is on AND the message looks like an order question → fetch mock orders and add them as a system message.
4. If CRM is on AND the message looks CRM-y → same with mock contacts.
5. Build the AI prompt (system + history) and call `lib/ai/client.ts`.
6. Persist the assistant message with the recorded `steps[]` (these render as the gray "analyzing → calling integration → generating" lines above the bubble).

The service layer — not the route, not the model — decides when to call the AI provider and what context to give it.

---

## 5. Config-driven admin dashboard (the headline feature)

**Where the config lives:** MongoDB collection **`dashboardconfigs`**, one document per project (unique on `projectId`). The seed script writes one for each of the two seeded projects.

**Schema** (`src/lib/db/models/DashboardConfig.ts`):

```ts
{
  projectId: ObjectId,            // unique
  title: string,                  // dashboard heading
  sections: [{
    id: string,
    title: string,
    description?: string,
    widgets: [{
      id: string,
      type: "stat" | "list" | "chart-bar" | "chart-line"
          | "table" | "markdown" | "integration-status",
      title: string,
      props: Mixed,                // widget-specific config (data source, etc.)
      width: "sm" | "md" | "lg" | "full",
    }]
  }],
  version: number,
}
```

**How it renders:** `src/components/admin/AdminDashboardClient.tsx` fetches `{ config, data }` via `/api/projects/[slug]/dashboard`, then maps each `section.widgets[]` entry to a component in `WidgetRenderer.tsx`. There is **no hard-coded layout** — reordering widgets, changing types, or adding sections in MongoDB is reflected on the page after a reload.

**Verifiable demo (no Loom needed):**

1. Run the app and log in as `alice@acme.test`. Open `/projects/acme/admin`. Note the layout.
2. In `mongosh`:

   ```bash
   mongosh "$MONGODB_URI"
   ```

   ```js
   use debales_ai
   db.projects.findOne({ slug: "acme" })
   // Copy the _id, e.g. ObjectId("...")
   const pid = db.projects.findOne({ slug: "acme" })._id

   // (a) Reorder sections — move "data" to the top:
   db.dashboardconfigs.updateOne(
     { projectId: pid },
     [{ $set: {
       sections: { $concatArrays: [
         { $filter: { input: "$sections", cond: { $eq: ["$$this.id", "data"] } } },
         { $filter: { input: "$sections", cond: { $ne: ["$$this.id", "data"] } } }
       ]},
       version: { $add: ["$version", 1] }
     } }]
   )

   // (b) Add a new markdown widget to the "kpis" section:
   db.dashboardconfigs.updateOne(
     { projectId: pid, "sections.id": "kpis" },
     { $push: { "sections.$.widgets": {
       id: "kpi-note",
       type: "markdown",
       title: "Note",
       props: { text: "Edited live from MongoDB!" },
       width: "full"
     }}, $inc: { version: 1 } }
   )

   // (c) Change a stat widget's data source:
   db.dashboardconfigs.updateOne(
     { projectId: pid },
     { $set: { "sections.0.widgets.0.props.dataSource": "messageCount",
               "sections.0.widgets.0.title": "Total messages" }}
   )
   ```

3. Reload `/projects/acme/admin` — the changes appear, while the chat UI at `/projects/acme/p/<piId>` is unchanged (config-driven rendering is intentionally scoped to the admin dashboard).

The dashboard header also shows `Config v<n>` and the last edited timestamp so changes are visibly attributable.

---

## 6. What is mocked / assumed

- **Auth** — replaced by a "login as" cookie carrying the seeded user `_id`. The cookie is HTTP-only. Not for production.
- **Integrations** — Shopify and CRM are deterministic in-memory mocks (`src/lib/integrations/mocks.ts`). Toggling them in the admin UI persists to the `productinstances` document. The chat decides which mock to call based on (a) the toggle and (b) a simple keyword check.
- **AI provider** — Gemini and OpenRouter are real HTTP calls; if no key, the mock provider returns a clearly-labelled echo. Rate-limit (429) errors fall back to the mock and surface as a step.

---

## 7. Where config-driven behavior lives

- **Admin dashboard:** **YES** — driven by `dashboardconfigs` collection (required).
- **Chat / sidebar / login / project picker:** standard React + conventional routing (allowed by the brief).

---

## 8. Bonus features included

- `data-testid` on key regions (`app-root`, `login-page`, `projects-page`, `project-shell`, `project-sidebar`, `chat-shell`, `chat-panel`, `chat-input`, `new-chat`, `admin-dashboard`, `section-*`, `widget-*`, `toggle-*`, `nav-admin`, `conv-*`).
- Vitest unit tests for pure access rules + Zod schemas (`scripts/access.test.ts`).
- Real AI API with rate-limit + provider-error fallback to the mock.
- Cross-tenant user (`carol@globex.test`) demonstrates membership-based scoping.

---

## 9. Deployment

- **Vercel:** push to GitHub, import in Vercel, set `MONGODB_URI` (and optionally an AI key), deploy.
- **Docker / local Mongo:** any MongoDB ≥ 6 works. The default seed uses `mongodb://localhost:27017/debales_ai`.
