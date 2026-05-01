"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchJSON } from "./fetcher";
import type { SectionConfig } from "@/lib/zod/schemas";

export interface DashboardData {
  conversationCount: number;
  messageCount: number;
  productInstanceCount: number;
  integrationsByInstance: {
    name: string;
    integrations: { type: "shopify" | "crm"; enabled: boolean }[];
  }[];
  recentMessages: { _id: string; role: string; content: string; createdAt: string }[];
  messagesPerDay: { day: string; count: number }[];
  shopifyOrders: { id: string; customer: string; total: number; status: string }[];
  crmContacts: { id: string; name: string; email: string; stage: string; lastTouch: string }[];
}

export interface DashboardConfigResp {
  _id: string;
  projectId: string;
  title: string;
  sections: SectionConfig[];
  version: number;
  updatedAt: string;
}

export function useDashboard(slug: string) {
  return useQuery({
    queryKey: ["dashboard", slug],
    queryFn: () =>
      fetchJSON<{
        project: { _id: string; slug: string; name: string };
        config: DashboardConfigResp;
        data: DashboardData;
      }>(`/api/projects/${slug}/dashboard`),
    enabled: !!slug,
  });
}

export function useUpdateDashboardConfig(slug: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (patch: { title?: string; sections?: SectionConfig[] }) =>
      fetchJSON(`/api/projects/${slug}/dashboard`, {
        method: "PATCH",
        body: JSON.stringify(patch),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["dashboard", slug] }),
  });
}
