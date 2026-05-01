"use client";
import { useEffect, useRef, useState } from "react";
import { useMessages, useSendMessage } from "@/hooks/useChat";

export function ChatPanel({
  conversationId,
  productInstanceId,
}: {
  conversationId: string;
  productInstanceId: string;
}) {
  const msgs = useMessages(conversationId);
  const send = useSendMessage(conversationId, productInstanceId);
  const [input, setInput] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs.data, send.isPending]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text) return;
    setInput("");
    send.mutate(text);
  }

  return (
    <div className="h-full flex flex-col" data-testid="chat-panel">
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {msgs.isLoading && <p className="text-xs text-slate-400">Loading messages…</p>}
        {msgs.isError && (
          <p className="text-xs text-red-500">
            {(msgs.error as Error).message}
          </p>
        )}
        {msgs.data?.messages.length === 0 && !send.isPending && (
          <p className="text-sm text-slate-500">
            Empty conversation. Say hi to your assistant.
          </p>
        )}
        {msgs.data?.messages.map((m) => (
          <MessageBubble key={m._id} role={m.role} content={m.content} steps={m.steps} />
        ))}
        {send.isPending && (
          <div className="text-xs text-slate-500 italic">
            <span className="inline-block animate-pulse">Assistant is thinking…</span>
          </div>
        )}
        {send.isError && (
          <div className="text-xs text-red-500">
            Failed to send: {(send.error as Error).message}
          </div>
        )}
        <div ref={endRef} />
      </div>
      <form
        onSubmit={submit}
        className="border-t border-slate-200 dark:border-slate-800 p-3 flex gap-2 bg-white dark:bg-slate-900"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask the assistant…"
          data-testid="chat-input"
          className="flex-1 px-3 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-brand"
          disabled={send.isPending}
        />
        <button
          type="submit"
          disabled={send.isPending || !input.trim()}
          className="px-4 py-2 rounded-md bg-brand text-white text-sm hover:bg-brand-dark disabled:opacity-50"
        >
          Send
        </button>
      </form>
    </div>
  );
}

function MessageBubble({
  role,
  content,
  steps,
}: {
  role: string;
  content: string;
  steps?: { label: string; detail: string }[];
}) {
  const isUser = role === "user";
  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div className={`max-w-[80%] ${isUser ? "" : "space-y-1"}`}>
        {!isUser && steps && steps.length > 0 && (
          <ul className="text-[11px] text-slate-500 space-y-0.5">
            {steps.map((s, i) => (
              <li key={i}>
                <span className="inline-block w-2 h-2 rounded-full bg-brand/60 mr-2 align-middle" />
                <span className="font-medium">{s.label}</span>
                {s.detail ? `: ${s.detail}` : ""}
              </li>
            ))}
          </ul>
        )}
        <div
          className={`px-4 py-2 rounded-2xl text-sm whitespace-pre-wrap ${
            isUser
              ? "bg-brand text-white rounded-br-sm"
              : "bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-bl-sm"
          }`}
        >
          {content}
        </div>
      </div>
    </div>
  );
}
