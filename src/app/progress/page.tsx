"use client";

import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { RequireAuth } from "@/components/RequireAuth";
import { ResponseList } from "@/components/responses/ResponseList";
import { buildSessions, formatSubmitted, phaseLabel, scorePercent } from "@/lib/responses";
import { useResponses } from "@/lib/useResponses";

export default function ProgressPage() {
  return (
    <RequireAuth>
      <AppShell>
        <ProgressContent />
      </AppShell>
    </RequireAuth>
  );
}

function ProgressContent() {
  const { responses, loading, error, isAdmin, email } = useResponses();

  const latest = responses[0];
  const beforeCount = responses.filter((r) => r.phase === "before").length;
  const afterCount = responses.filter((r) => r.phase === "after").length;
  const pairs = buildSessions(responses).filter((s) => s.before && s.after).length;

  return (
    <div className="settings-stack">
      <section className="page-blank">
        <h1>My Progress</h1>
        <p>
          {isAdmin
            ? "Every check-in from the device, for everyone, as it arrives."
            : "Notice patterns over time, at your own pace."}
        </p>
      </section>

      {!loading && !error && responses.length === 0 ? (
        <section className="settings-card">
          <p className="section-lead" style={{ margin: 0 }}>
            No check-ins yet. On the device, pick <strong>Before speaking</strong>,
            answer the questions, then pick <strong>After speaking</strong> once you
            are done. The device signs in as {isAdmin ? "the account in its secrets.h" : <strong>{email}</strong>}.
          </p>
        </section>
      ) : (
        <section className="dash-cards">
          <article className="dash-card">
            <p className="dash-card-label">Latest check-in</p>
            <h3>{latest ? `${latest.totalScore} / ${latest.maxScore}` : "—"}</h3>
            <p>
              {latest
                ? `${phaseLabel(latest.phase)} · ${scorePercent(latest)}% · ${formatSubmitted(latest.submittedAt)}`
                : "Waiting for the device"}
            </p>
          </article>
          <article className="dash-card">
            <p className="dash-card-label">Check-ins</p>
            <h3>{responses.length}</h3>
            <p>
              {beforeCount} before · {afterCount} after
            </p>
          </article>
          <article className="dash-card">
            <p className="dash-card-label">Before + After pairs</p>
            <h3>{pairs}</h3>
            <p>
              Compare them in <Link href="/prediction">Prediction vs Reality</Link>.
            </p>
          </article>
        </section>
      )}

      <ResponseList
        responses={responses}
        loading={loading}
        error={error}
        canManage={isAdmin}
      />
    </div>
  );
}
