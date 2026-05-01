"use client";
import { useEffect, useState } from "react";
import {
  useConversations,
  useCreateConversation,
} from "@/hooks/useChat";
import { ChatPanel } from "./ChatPanel";

export function ChatShell({
  projectSlug,
  productInstanceId,
}: {
  projectSlug: string;
  productInstanceId: string;
}) {
  const convs = useConversations(productInstanceId);
  const create = useCreateConversation(productInstanceId);
  const [selected, setSelected] = useState<string | null>(null);

  // Auto-select most recent conversation when list loads.
  useEffect(() => {
    if (!selected && convs.data?.conversations.length) {
      setSelected(convs.data.conversations[0]._id);
    }
  }, [convs.data, selected]);

  return (
    <div className="h-screen flex" data-testid="chat-shell">
      <div className="w-72 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col">
        <div className="p-3 border-b border-slate-200 dark:border-slate-800">
          <button
            data-testid="new-chat"
            onClick={() =>
              create.mutate(undefined, {
                onSuccess: (r) => setSelected(r.conversation._id),
              })
            }
            className="w-full px-3 py-2 rounded-md bg-brand text-white text-sm hover:bg-brand-dark disabled:opacity-50"
            disabled={create.isPending}
          >
            {create.isPending ? "Creating…" : "+ New chat"}
          </button>
        </div>
        <div className="flex-1 overflow-y-auto">
          {convs.isLoading && (
            <p className="p-3 text-xs text-slate-400">Loading…</p>
          )}
          {convs.isError && (
            <p className="p-3 text-xs text-red-500">
              {(convs.error as Error).message}
            </p>
          )}
          {convs.data && convs.data.conversations.length === 0 && (
            <p className="p-3 text-xs text-slate-400">
              No conversations yet — start one above.
            </p>
          )}
          <ul>
            {convs.data?.conversations.map((c) => (
              <li key={c._id}>
                <button
                  onClick={() => setSelected(c._id)}
                  data-testid={`conv-${c._id}`}
                  className={`w-full text-left px-3 py-2 text-sm border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 ${
                    selected === c._id ? "bg-brand/10" : ""
                  }`}
                >
                  <div className="truncate font-medium">{c.title}</div>
                  <div className="text-[10px] text-slate-400">
                    {new Date(c.updatedAt).toLocaleString()}
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="flex-1 min-w-0">
        {selected ? (
          <ChatPanel
            conversationId={selected}
            productInstanceId={productInstanceId}
          />
        ) : (
          <div className="h-full flex items-center justify-center text-slate-500 text-sm">
            Pick or create a conversation.
          </div>
        )}
      </div>
    </div>
  );
}
