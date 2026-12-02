"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { RequireAuth } from "@/components/RequireAuth";

export default function AdminPage() {
  return (
    <RequireAuth role="admin">
      <AdminRedirect />
    </RequireAuth>
  );
}

function AdminRedirect() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/settings");
  }, [router]);

  return (
    <div className="page-center">
      <p className="muted">Opening settings…</p>
    </div>
  );
}
