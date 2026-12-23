"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

import { useAuth } from "@/lib/auth";

/** Redirects to /login when there is no authenticated user. */
export function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) {
      const next = encodeURIComponent(pathname);
      router.replace(`/login?next=${next}`);
    }
  }, [loading, user, router, pathname]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-24 text-stone-400">
        <span className="h-7 w-7 animate-spin rounded-full border-[3px] border-teal-600 border-t-transparent" />
        <p className="text-sm">Loading…</p>
      </div>
    );
  }
  if (!user) return null;
  return <>{children}</>;
}
