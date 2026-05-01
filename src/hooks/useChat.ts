"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchJSON } from "./fetcher";

export interface ConversationSummary {
  _id: string;
  title: string;
  productInstanceId: string;
  projectId: string;
  updatedAt: string;
}

export interface ChatMessage {
  _id: string;
  role: "user" | "assistant" | "system";
  content: string;
  steps?: { label: string; detail: string }[];
  createdAt: string;
}

export function useConversations(productInstanceId?: string) {
  return useQuery({
    queryKey: ["conversations", productInstanceId],
    queryFn: () =>
      fetchJSON<{ conversations: ConversationSummary[] }>(
        `/api/product-instances/${productInstanceId}/conversations`
      ),
    enabled: !!productInstanceId,
  });
}

export function useCreateConversation(productInstanceId?: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (title?: string) =>
      fetchJSON<{ conversation: ConversationSummary }>(
        `/api/product-instances/${productInstanceId}/conversations`,
        { method: "POST", body: JSON.stringify({ title }) }
      ),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["conversations", productInstanceId] }),
  });
}

export function useMessages(conversationId?: string) {
  return useQuery({
    queryKey: ["messages", conversationId],
    queryFn: () =>
      fetchJSON<{ messages: ChatMessage[] }>(
        `/api/conversations/${conversationId}/messages`
      ),
    enabled: !!conversationId,
  });
}

export function useSendMessage(conversationId?: string, productInstanceId?: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (content: string) =>
      fetchJSON<{ user: ChatMessage; assistant: ChatMessage }>(
        `/api/conversations/${conversationId}/messages`,
        { method: "POST", body: JSON.stringify({ content }) }
      ),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["messages", conversationId] });
      qc.invalidateQueries({ queryKey: ["conversations", productInstanceId] });
    },
  });
}
