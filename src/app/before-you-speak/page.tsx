"use client";

import { AppShell } from "@/components/AppShell";
import { RequireAuth } from "@/components/RequireAuth";

export default function BeforeYouSpeakPage() {
  return (
    <RequireAuth>
      <AppShell>
        <section className="page-blank">
          <h1>Before You Speak</h1>
          <p>Prepare gently before a speaking moment.</p>
        </section>
      </AppShell>
    </RequireAuth>
  );
}
