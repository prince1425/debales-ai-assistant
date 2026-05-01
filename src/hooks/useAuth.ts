"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchJSON } from "./fetcher";

export interface MeUser {
  _id: string;
  email: string;
  name: string;
  memberships: { projectId: string; role: "admin" | "member" }[];
}

export function useMe() {
  return useQuery({
    queryKey: ["me"],
    queryFn: () => fetchJSON<{ user: MeUser | null }>("/api/auth/me"),
    staleTime: 30_000,
  });
}

export function useSeedUsers() {
  return useQuery({
    queryKey: ["seed-users"],
    queryFn: () =>
      fetchJSON<{ users: MeUser[] }>("/api/auth/login-as"),
  });
}

export function useLoginAs() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) =>
      fetchJSON<{ user: MeUser }>("/api/auth/login-as", {
        method: "POST",
        body: JSON.stringify({ userId }),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["me"] }),
  });
}

export function useLogout() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => fetchJSON("/api/auth/login-as", { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["me"] }),
  });
}
