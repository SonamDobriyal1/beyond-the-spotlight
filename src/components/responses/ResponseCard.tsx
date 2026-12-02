"use client";

import { useState } from "react";
import { formatSubmitted, phaseLabel, scorePercent } from "@/lib/responses";
import type { DeviceResponse } from "@/lib/types";

export function ResponseCard({
  response,
  onDelete,
}: {
  response: DeviceResponse;
  onDelete?: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const answers = [...response.answers].sort((a, b) => a.order - b.order);

  return (
    <li>
      <div
        className="dash-card-top"
        style={{ marginBottom: "0.5rem", justifyContent: "flex-start", flexWrap: "wrap" }}
      >
        <span
          className={`studio-pill ${
            response.phase === "before"
              ? "studio-pill--purple"
              : response.phase === "after"
                ? "studio-pill--green"
                : "studio-pill--gray"
          }`}
        >
          {phaseLabel(response.phase)}
        </span>
        <span className="studio-pill studio-pill--purple">
          {response.totalScore} / {response.maxScore} · {scorePercent(response)}%
        </span>
        <span className="studio-pill studio-pill--gray">
          {formatSubmitted(response.submittedAt)}
        </span>
      </div>
      <p className="field-hint" style={{ marginBottom: "0.75rem" }}>
        {response.questionCount} questions · {response.userEmail} · {response.deviceId}
      </p>

      {open && (
        <ol style={{ margin: "0 0 0.85rem", paddingLeft: "1.2rem", display: "grid", gap: "0.6rem" }}>
          {answers.map((a, i) => (
            <li key={`${response.id}-${a.questionId}-${i}`}>
              <p className="question-text" style={{ margin: 0 }}>
                {a.question}
              </p>
              <div className="pointer-chips" style={{ margin: "0.35rem 0 0" }}>
                <span>Score {a.score}</span>
                <span>{a.answer}</span>
              </div>
            </li>
          ))}
        </ol>
      )}

      <div className="question-actions">
        <button type="button" className="btn-ghost" onClick={() => setOpen((v) => !v)}>
          {open ? "Hide answers" : "Show answers"}
        </button>
        {onDelete && (
          <button type="button" className="btn-danger" onClick={() => onDelete(response.id)}>
            Delete
          </button>
        )}
      </div>
    </li>
  );
}
