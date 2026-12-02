"use client";

import { AppShell } from "@/components/AppShell";
import { RequireAuth } from "@/components/RequireAuth";

export default function PredictionPage() {
  return (
    <RequireAuth>
      <AppShell>
        <section className="page-blank">
          <h1>Prediction vs Reality</h1>
          <p>Compare what you feared with what actually happened.</p>
        </section>
      </AppShell>
    </RequireAuth>
  );
}
