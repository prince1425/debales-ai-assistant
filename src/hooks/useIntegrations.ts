"use client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchJSON } from "./fetcher";

export function useToggleIntegration(productInstanceId: string, projectSlug: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ type, enabled }: { type: "shopify" | "crm"; enabled: boolean }) =>
      fetchJSON<{
        integrations: { type: "shopify" | "crm"; enabled: boolean }[];
      }>(`/api/product-instances/${productInstanceId}/integrations`, {
        method: "PATCH",
        body: JSON.stringify({ type, enabled }),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["project", projectSlug] });
      qc.invalidateQueries({ queryKey: ["dashboard", projectSlug] });
    },
  });
}
