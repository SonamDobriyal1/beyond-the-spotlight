"use client";

import { AppShell } from "@/components/AppShell";
import { RequireAuth } from "@/components/RequireAuth";
import { IconLeaf } from "@/components/icons";

export default function DashboardPage() {
  return (
    <RequireAuth>
      <AppShell>
        <DashboardContent />
      </AppShell>
    </RequireAuth>
  );
}

function DashboardContent() {
  return (
    <>
      <section className="dash-hero">
        <div>
          <p className="dash-kicker">Demo data · Your space to explore</p>
          <h1 className="dash-title">
            Your growth happens <em>beyond the spotlight.</em>
          </h1>
          <p className="dash-copy">
            This is your space to notice feelings, track predictions, and look
            back with kindness. Nothing here is graded — it&apos;s just for you.
          </p>
        </div>

        <div className="dash-actions">
          <button type="button" className="btn-dark">
            + Prepare for a Speaking Experience
          </button>
          <button type="button" className="btn-soft">
            <IconLeaf className="studio-top-icon" />
            Grounding reset
          </button>
        </div>
      </section>

      <section className="dash-cards">
        <article className="dash-card">
          <div className="dash-card-top">
            <p className="dash-card-label">Self Check-in</p>
            <span className="studio-pill studio-pill--green">Mild (3/10)</span>
          </div>
          <h3>How am I feeling right now?</h3>
          <p>
            A quick pulse check before you prepare. Notice your body, then choose
            what would help.
          </p>
        </article>
      </section>
    </>
  );
}
