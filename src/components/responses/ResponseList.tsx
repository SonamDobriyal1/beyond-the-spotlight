"use client";

import { useMemo, useState } from "react";
import { ResponseCard } from "@/components/responses/ResponseCard";
import { deleteResponse, scorePercent, toCsv } from "@/lib/responses";
import type { DeviceResponse, ResponsePhase } from "@/lib/types";

type PhaseFilter = "all" | ResponsePhase;

export function ResponseList({
  responses,
  loading,
  error,
  canManage,
}: {
  responses: DeviceResponse[];
  loading: boolean;
  error: string;
  /** Admins can filter by person, and delete */
  canManage: boolean;
}) {
  const [filter, setFilter] = useState("");
  const [phase, setPhase] = useState<PhaseFilter>("all");
  const [actionError, setActionError] = useState("");

  const visible = useMemo(() => {
    const term = filter.trim().toLowerCase();
    return responses.filter(
      (r) =>
        (phase === "all" || r.phase === phase) &&
        (!term ||
          r.userEmail.toLowerCase().includes(term) ||
          r.deviceId.toLowerCase().includes(term)),
    );
  }, [responses, filter, phase]);

  const average = visible.length
    ? Math.round(visible.reduce((sum, r) => sum + scorePercent(r), 0) / visible.length)
    : 0;

  async function onDelete(id: string) {
    if (!window.confirm("Delete this response permanently?")) return;
    setActionError("");
    try {
      await deleteResponse(id);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Could not delete response.");
    }
  }

  function onExport() {
    const blob = new Blob([toCsv(visible)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `responses-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  const shownError = error || actionError;

  return (
    <section className="admin-list-panel">
      <div className="list-heading">
        <h2>Check-in history</h2>
        <button
          type="button"
          className="btn-ghost"
          onClick={onExport}
          disabled={visible.length === 0}
        >
          Export CSV
        </button>
      </div>
      <p className="field-hint" style={{ marginBottom: "1rem" }}>
        Updates live when the device submits. {visible.length} check-ins
        {visible.length > 0 && ` · average ${average}%`}
      </p>

      <div className="question-actions" style={{ marginBottom: "1rem" }}>
        {(["all", "before", "after"] as const).map((p) => (
          <button
            key={p}
            type="button"
            className={phase === p ? "btn-dark" : "btn-ghost"}
            onClick={() => setPhase(p)}
          >
            {p === "all" ? "All" : p === "before" ? "Before" : "After"}
          </button>
        ))}
      </div>

      {canManage && (
        <div className="question-form" style={{ marginTop: 0, marginBottom: "1rem" }}>
          <input
            type="search"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter by email or device"
          />
        </div>
      )}

      {shownError && (
        <p className="form-error" role="alert" style={{ marginBottom: "1rem" }}>
          {shownError}
        </p>
      )}

      {loading ? (
        <p className="muted">Loading check-ins…</p>
      ) : visible.length === 0 ? (
        <p className="muted">No check-ins here yet. Finish a questionnaire on the device.</p>
      ) : (
        <ul className="question-list">
          {visible.map((r) => (
            <ResponseCard
              key={r.id}
              response={r}
              onDelete={canManage ? onDelete : undefined}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
