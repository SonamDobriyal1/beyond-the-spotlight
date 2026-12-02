"use client";

import { AppShell } from "@/components/AppShell";
import { RequireAuth } from "@/components/RequireAuth";

export default function ExperiencesPage() {
  return (
    <RequireAuth>
      <AppShell>
        <section className="page-blank">
          <h1>My Speaking Experiences</h1>
          <p>Your speaking moments, gathered in one place.</p>
        </section>
      </AppShell>
    </RequireAuth>
  );
}
