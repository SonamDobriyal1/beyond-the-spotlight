"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import type { UserRole } from "@/lib/types";

type RequireAuthProps = {
  children: ReactNode;
  role?: UserRole;
};

export function RequireAuth({ children, role }: RequireAuthProps) {
  const { user, role: currentRole, loading, configured } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!configured) return;

    if (!user) {
      router.replace("/login");
      return;
    }

    if (role === "admin" && currentRole !== "admin") {
      router.replace("/dashboard");
    }
  }, [user, currentRole, loading, configured, role, router]);

  if (loading) {
    return (
      <div className="page-center">
        <p className="muted">Loading…</p>
      </div>
    );
  }

  if (!configured) {
    return (
      <div className="page-center">
        <p className="muted">
          Configure Firebase in <code>.env</code> or <code>.env.local</code> to
          continue.
        </p>
      </div>
    );
  }

  if (!user) return null;
  if (role === "admin" && currentRole !== "admin") return null;

  return <>{children}</>;
}
