"use client";

import { useMemo, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { RequireAuth } from "@/components/RequireAuth";
import { CompareBars, TrendChart } from "@/components/responses/TrendChart";
import {
  buildSessions,
  compareSession,
  formatSubmitted,
  questionTrends,
  scorePercent,
} from "@/lib/responses";
import { useResponses } from "@/lib/useResponses";
import type { DeviceResponse, SpeakingSession } from "@/lib/types";

export default function PredictionPage() {
  return (
    <RequireAuth>
      <AppShell>
        <PredictionContent />
      </AppShell>
    </RequireAuth>
  );
}

/** Highest score a single answer can get in this run (4 for the 1–4 dial). */
function perQuestionMax(r: DeviceResponse | null): number {
  if (!r || !r.questionCount) return 4;
  return Math.max(1, Math.round(r.maxScore / r.questionCount));
}

function average(values: number[]): number | null {
  return values.length ? Math.round(values.reduce((s, v) => s + v, 0) / values.length) : null;
}

function formatChange(delta: number | null): string {
  if (delta === null) return "—";
  if (delta === 0) return "No change";
  return `${delta > 0 ? "+" : ""}${delta}%`;
}

function PredictionContent() {
  const { responses, loading, error, isAdmin } = useResponses();
  const [person, setPerson] = useState("all");

  const people = useMemo(
    () => [...new Set(responses.map((r) => r.userEmail))].sort(),
    [responses],
  );

  const scoped = useMemo(
    () => (person === "all" ? responses : responses.filter((r) => r.userEmail === person)),
    [responses, person],
  );

  const sessions = useMemo(() => buildSessions(scoped), [scoped]);
  const paired = sessions.filter((s) => s.before && s.after);
  const trends = useMemo(() => questionTrends(scoped), [scoped]);
  const latestPair: SpeakingSession | undefined = paired[paired.length - 1];

  const beforeAvg = average(scoped.filter((r) => r.phase === "before").map(scorePercent));
  const afterAvg = average(scoped.filter((r) => r.phase === "after").map(scorePercent));
  const changes = paired.map((s) => scorePercent(s.after!) - scorePercent(s.before!));
  const avgChange = average(changes);
  const lighter = changes.filter((c) => c < 0).length;

  if (loading) {
    return <p className="muted">Loading your check-ins…</p>;
  }

  return (
    <div className="settings-stack">
      <section className="page-blank">
        <h1>Prediction vs Reality</h1>
        <p>
          Compare what you feared with what actually happened. Before is what you
          expected; After is how it felt once you had spoken. A lower score means
          the worry was lighter.
        </p>
      </section>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      {isAdmin && people.length > 1 && (
        <section className="question-form" style={{ marginTop: 0, maxWidth: "24rem" }}>
          <label>
            <span>Person</span>
            <select
              value={person}
              onChange={(e) => setPerson(e.target.value)}
              style={{
                border: "1px solid var(--line)",
                borderRadius: 12,
                padding: "0.85rem 0.95rem",
                background: "#fff",
              }}
            >
              <option value="all">Everyone</option>
              {people.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </label>
        </section>
      )}

      <section className="dash-cards">
        <article className="dash-card">
          <p className="dash-card-label">Before speaking</p>
          <h3>{beforeAvg === null ? "—" : `${beforeAvg}%`}</h3>
          <p>Average expected worry across every Before check-in.</p>
        </article>
        <article className="dash-card">
          <p className="dash-card-label">After speaking</p>
          <h3>{afterAvg === null ? "—" : `${afterAvg}%`}</h3>
          <p>Average felt worry across every After check-in.</p>
        </article>
        <article className="dash-card">
          <p className="dash-card-label">Reality vs prediction</p>
          <h3>{formatChange(avgChange)}</h3>
          <p>
            {paired.length === 0
              ? "Do a Before and an After check-in to see this."
              : `${lighter} of ${paired.length} sessions felt lighter than predicted.`}
          </p>
        </article>
      </section>

      {sessions.length === 0 ? (
        <section className="settings-card">
          <p className="section-lead" style={{ margin: 0 }}>
            Nothing to compare yet. On the device, pick <strong>Before speaking</strong>{" "}
            and answer; after you have spoken, pick <strong>After speaking</strong>. The
            After run repeats the same questions so they can be compared here.
          </p>
        </section>
      ) : (
        <>
          <section className="admin-list-panel">
            <div className="list-heading">
              <h2>Trend over time</h2>
            </div>
            <TrendChart sessions={sessions} />
          </section>

          {latestPair && (
            <section className="admin-list-panel">
              <div className="list-heading">
                <h2>Latest session</h2>
                <span className="studio-pill studio-pill--gray">
                  {formatSubmitted(latestPair.before!.submittedAt)}
                </span>
              </div>
              <p className="field-hint" style={{ marginBottom: "1rem" }}>
                Before {latestPair.before!.totalScore}/{latestPair.before!.maxScore} (
                {scorePercent(latestPair.before!)}%) → After {latestPair.after!.totalScore}/
                {latestPair.after!.maxScore} ({scorePercent(latestPair.after!)}%)
                {isAdmin && ` · ${latestPair.userEmail}`}
              </p>
              <ul className="question-list">
                {compareSession(latestPair).map((row) => (
                  <li key={row.questionId}>
                    <p className="question-text">{row.question}</p>
                    <CompareBars
                      before={row.before}
                      after={row.after}
                      max={perQuestionMax(latestPair.before)}
                    />
                  </li>
                ))}
              </ul>
            </section>
          )}

          {trends.length > 0 && (
            <section className="admin-list-panel">
              <div className="list-heading">
                <h2>Question by question</h2>
              </div>
              <p className="field-hint" style={{ marginBottom: "1rem" }}>
                Average score for each question across all check-ins it appeared in.
              </p>
              <ul className="question-list">
                {trends.map((t) => (
                  <li key={t.questionId}>
                    <p className="question-text">{t.question}</p>
                    <CompareBars before={t.beforeAvg} after={t.afterAvg} max={4} />
                    <p className="field-hint" style={{ marginTop: "0.4rem" }}>
                      Asked {t.beforeCount} times before, {t.afterCount} times after
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="admin-list-panel">
            <div className="list-heading">
              <h2>All sessions</h2>
            </div>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.92rem" }}>
                <thead>
                  <tr style={{ textAlign: "left", color: "var(--ink-soft)" }}>
                    <th style={{ padding: "0.5rem" }}>#</th>
                    <th style={{ padding: "0.5rem" }}>Date</th>
                    {isAdmin && <th style={{ padding: "0.5rem" }}>Person</th>}
                    <th style={{ padding: "0.5rem" }}>Before</th>
                    <th style={{ padding: "0.5rem" }}>After</th>
                    <th style={{ padding: "0.5rem" }}>Change</th>
                  </tr>
                </thead>
                <tbody>
                  {[...sessions].reverse().map((s, i) => {
                    const delta =
                      s.before && s.after ? scorePercent(s.after) - scorePercent(s.before) : null;
                    return (
                      <tr key={s.sessionId} style={{ borderTop: "1px solid var(--line)" }}>
                        <td style={{ padding: "0.5rem" }}>{sessions.length - i}</td>
                        <td style={{ padding: "0.5rem" }}>{formatSubmitted(s.startedAt)}</td>
                        {isAdmin && <td style={{ padding: "0.5rem" }}>{s.userEmail}</td>}
                        <td style={{ padding: "0.5rem" }}>
                          {s.before ? `${scorePercent(s.before)}%` : "—"}
                        </td>
                        <td style={{ padding: "0.5rem" }}>
                          {s.after ? `${scorePercent(s.after)}%` : "Not yet"}
                        </td>
                        <td style={{ padding: "0.5rem" }}>{formatChange(delta)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
