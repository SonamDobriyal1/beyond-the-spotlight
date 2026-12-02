"use client";

import { AppShell } from "@/components/AppShell";
import { RequireAuth } from "@/components/RequireAuth";

export default function ProgressPage() {
  return (
    <RequireAuth>
      <AppShell>
        <section className="page-blank">
          <h1>My Progress</h1>
          <p>Notice patterns over time, at your own pace.</p>
        </section>
      </AppShell>
    </RequireAuth>
  );
}
