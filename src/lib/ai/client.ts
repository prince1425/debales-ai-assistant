/**
 * AI provider client. Service layer decides when to call this.
 *
 * Supports: gemini (free tier), openrouter (free models), mock (no key).
 * Falls back to mock if no key configured or rate-limited.
 */

export interface AIMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface AIResult {
  content: string;
  provider: "gemini" | "openrouter" | "mock";
  fallback?: string;
}

const PROVIDER = (process.env.AI_PROVIDER || "mock").toLowerCase();

export async function generate(messages: AIMessage[]): Promise<AIResult> {
  try {
    if (PROVIDER === "gemini" && process.env.GEMINI_API_KEY) {
      return await callGemini(messages);
    }
    if (PROVIDER === "openrouter" && process.env.OPENROUTER_API_KEY) {
      return await callOpenRouter(messages);
    }
    return mockReply(messages);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "unknown";
    const fallback = mockReply(messages);
    return { ...fallback, fallback: `AI provider failed: ${msg}` };
  }
}

async function callGemini(messages: AIMessage[]): Promise<AIResult> {
  const sys = messages.filter((m) => m.role === "system").map((m) => m.content).join("\n");
  const contents = messages
    .filter((m) => m.role !== "system")
    .map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));
  const url =
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=" +
    encodeURIComponent(process.env.GEMINI_API_KEY!);
  const body: Record<string, unknown> = { contents };
  if (sys) body.systemInstruction = { parts: [{ text: sys }] };
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const text = await res.text();
    if (res.status === 429) throw new Error("Gemini rate limited (429)");
    throw new Error(`Gemini ${res.status}: ${text.slice(0, 200)}`);
  }
  const data = (await res.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const text =
    data.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || "";
  return { content: text || "(empty response)", provider: "gemini" };
}

async function callOpenRouter(messages: AIMessage[]): Promise<AIResult> {
  const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
    },
    body: JSON.stringify({
      model: process.env.OPENROUTER_MODEL || "meta-llama/llama-3.2-3b-instruct:free",
      messages,
    }),
  });
  if (!res.ok) {
    const text = await res.text();
    if (res.status === 429) throw new Error("OpenRouter rate limited (429)");
    throw new Error(`OpenRouter ${res.status}: ${text.slice(0, 200)}`);
  }
  const data = (await res.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const text = data.choices?.[0]?.message?.content || "";
  return { content: text || "(empty response)", provider: "openrouter" };
}

function mockReply(messages: AIMessage[]): AIResult {
  const last = messages.filter((m) => m.role === "user").slice(-1)[0]?.content || "";
  const ctx = messages
    .filter((m) => m.role === "system")
    .map((m) => m.content)
    .join(" | ");
  const reply = [
    "(mock AI) ",
    last
      ? `You said: "${last.slice(0, 200)}". `
      : "Hello — I'm the assistant. ",
    "Set AI_PROVIDER=gemini or openrouter with a key for real responses.",
    ctx ? ` [context: ${ctx.slice(0, 120)}]` : "",
  ].join("");
  return { content: reply, provider: "mock" };
}
