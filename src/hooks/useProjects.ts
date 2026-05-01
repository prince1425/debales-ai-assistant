"use client";
import { useQuery } from "@tanstack/react-query";
import { fetchJSON } from "./fetcher";

export interface ProjectSummary {
  _id: string;
  slug: string;
  name: string;
  namespace: string;
  description: string;
  role?: "admin" | "member";
}

export interface ProductInstanceSummary {
  _id: string;
  projectId: string;
  namespace: string;
  productType: string;
  displayName: string;
  integrations: { type: "shopify" | "crm"; enabled: boolean }[];
}

export function useProjects() {
  return useQuery({
    queryKey: ["projects"],
    queryFn: () =>
      fetchJSON<{ projects: ProjectSummary[] }>("/api/projects"),
  });
}

export function useProject(slug: string) {
  return useQuery({
    queryKey: ["project", slug],
    queryFn: () =>
      fetchJSON<{
        project: ProjectSummary;
        instances: ProductInstanceSummary[];
      }>(`/api/projects/${slug}`),
    enabled: !!slug,
  });
}
