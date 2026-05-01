"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useLoginAs, useMe, useSeedUsers } from "@/hooks/useAuth";

export default function LoginPage() {
  const router = useRouter();
  const me = useMe();
  const seed = useSeedUsers();
  const loginAs = useLoginAs();

  useEffect(() => {
    if (me.data?.user) router.replace("/projects");
  }, [me.data, router]);

  return (
    <main
      className="min-h-screen flex items-center justify-center p-6"
      data-testid="login-page"
    >
      <div className="w-full max-w-md bg-white dark:bg-slate-900 shadow rounded-2xl p-6 border border-slate-200 dark:border-slate-800">
        <h1 className="text-2xl font-semibold mb-1">Debales AI</h1>
        <p className="text-sm text-slate-500 mb-6">
          Demo auth — pick a seeded user to log in as.
        </p>
        {seed.isLoading && <p className="text-sm">Loading users…</p>}
        {seed.isError && (
          <p className="text-sm text-red-600">
            Could not load users. Did you run <code>npm run seed</code>?
          </p>
        )}
        {seed.data && seed.data.users.length === 0 && (
          <p className="text-sm text-amber-600">
            No users in DB. Run <code>npm run seed</code>.
          </p>
        )}
        <ul className="space-y-2">
          {seed.data?.users.map((u) => (
            <li key={u._id}>
              <button
                data-testid={`login-${u.email}`}
                onClick={() =>
                  loginAs.mutate(u._id, {
                    onSuccess: () => router.replace("/projects"),
                  })
                }
                className="w-full text-left px-4 py-3 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-brand hover:bg-brand/5 transition"
              >
                <div className="font-medium">{u.name}</div>
                <div className="text-xs text-slate-500">{u.email}</div>
                <div className="mt-1 flex flex-wrap gap-1">
                  {u.memberships.map((m, i) => (
                    <span
                      key={i}
                      className="text-[10px] uppercase tracking-wide px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800"
                    >
                      {m.role}
                    </span>
                  ))}
                </div>
              </button>
            </li>
          ))}
        </ul>
        {loginAs.isError && (
          <p className="text-sm text-red-600 mt-3">
            Login failed: {(loginAs.error as Error).message}
          </p>
        )}
      </div>
    </main>
  );
}
