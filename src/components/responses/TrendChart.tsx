"use client";

import { scorePercent } from "@/lib/responses";
import type { SpeakingSession } from "@/lib/types";

const WIDTH = 640;
const HEIGHT = 220;
const PAD = { top: 16, right: 16, bottom: 28, left: 36 };

const BEFORE_COLOR = "var(--purple-text)";
const AFTER_COLOR = "var(--green)";

/** Score % of each session's Before and After run, oldest on the left. */
export function TrendChart({ sessions }: { sessions: SpeakingSession[] }) {
  const innerW = WIDTH - PAD.left - PAD.right;
  const innerH = HEIGHT - PAD.top - PAD.bottom;
  const n = sessions.length;
  const x = (i: number) => PAD.left + (n <= 1 ? innerW / 2 : (innerW * i) / (n - 1));
  const y = (pct: number) => PAD.top + innerH - (innerH * pct) / 100;

  const series = (side: "before" | "after") =>
    sessions
      .map((s, i) => {
        const r = s[side];
        return r ? { i, pct: scorePercent(r) } : null;
      })
      .filter((p): p is { i: number; pct: number } => p !== null);

  const path = (points: { i: number; pct: number }[]) =>
    points.map((p, k) => `${k ? "L" : "M"}${x(p.i)},${y(p.pct)}`).join(" ");

  const before = series("before");
  const after = series("after");

  return (
    <div>
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        width="100%"
        role="img"
        aria-label="Before and after scores over time"
      >
        {[0, 25, 50, 75, 100].map((tick) => (
          <g key={tick}>
            <line
              x1={PAD.left}
              x2={WIDTH - PAD.right}
              y1={y(tick)}
              y2={y(tick)}
              stroke="var(--line)"
            />
            <text x={PAD.left - 8} y={y(tick) + 4} fontSize="11" textAnchor="end" fill="var(--ink-soft)">
              {tick}%
            </text>
          </g>
        ))}

        {sessions.map((s, i) =>
          n <= 12 || i % Math.ceil(n / 12) === 0 ? (
            <text
              key={s.sessionId}
              x={x(i)}
              y={HEIGHT - 8}
              fontSize="11"
              textAnchor="middle"
              fill="var(--ink-soft)"
            >
              {i + 1}
            </text>
          ) : null,
        )}

        <path d={path(before)} fill="none" stroke={BEFORE_COLOR} strokeWidth="2.5" />
        <path d={path(after)} fill="none" stroke={AFTER_COLOR} strokeWidth="2.5" />
        {before.map((p) => (
          <circle key={`b${p.i}`} cx={x(p.i)} cy={y(p.pct)} r="4" fill={BEFORE_COLOR}>
            <title>Session {p.i + 1} before: {p.pct}%</title>
          </circle>
        ))}
        {after.map((p) => (
          <circle key={`a${p.i}`} cx={x(p.i)} cy={y(p.pct)} r="4" fill={AFTER_COLOR}>
            <title>Session {p.i + 1} after: {p.pct}%</title>
          </circle>
        ))}
      </svg>
      <div className="question-actions" style={{ marginTop: "0.5rem" }}>
        <span className="field-hint">
          <span style={{ color: BEFORE_COLOR }}>●</span> Before speaking
        </span>
        <span className="field-hint">
          <span style={{ color: AFTER_COLOR }}>●</span> After speaking
        </span>
        <span className="field-hint">Numbers along the bottom are sessions, oldest first.</span>
      </div>
    </div>
  );
}

/** Two horizontal bars for one question, scaled to the top answer score. */
export function CompareBars({
  before,
  after,
  max,
}: {
  before: number | null;
  after: number | null;
  max: number;
}) {
  const bar = (value: number | null, color: string, label: string) => (
    <div style={{ display: "grid", gridTemplateColumns: "3.5rem 1fr 2.5rem", gap: "0.5rem", alignItems: "center" }}>
      <span className="field-hint">{label}</span>
      <div style={{ height: 10, borderRadius: 999, background: "var(--chip-gray)", overflow: "hidden" }}>
        {value !== null && (
          <div
            style={{
              width: `${Math.min(100, (value / max) * 100)}%`,
              height: "100%",
              background: color,
              borderRadius: 999,
            }}
          />
        )}
      </div>
      <span className="field-hint" style={{ textAlign: "right" }}>
        {value === null ? "—" : value}
      </span>
    </div>
  );

  return (
    <div style={{ display: "grid", gap: "0.3rem" }}>
      {bar(before, BEFORE_COLOR, "Before")}
      {bar(after, AFTER_COLOR, "After")}
    </div>
  );
}
