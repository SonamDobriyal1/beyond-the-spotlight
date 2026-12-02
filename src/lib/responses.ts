import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  where,
  type QuerySnapshot,
  type Timestamp,
} from "firebase/firestore";
import { getFirebaseDb } from "./firebase";
import type {
  DeviceResponse,
  ResponseAnswer,
  ResponsePhase,
  SpeakingSession,
} from "./types";

/** Written by the ESP32-C3 device; the dashboard only reads and deletes. */
const COLLECTION = "responses";

type ResponseDoc = {
  deviceId?: string;
  userEmail?: string;
  phase?: string;
  sessionId?: string;
  submittedAt?: Timestamp;
  questionCount?: number;
  totalScore?: number;
  maxScore?: number;
  answers?: Partial<ResponseAnswer>[];
};

function toResponse(id: string, data: ResponseDoc): DeviceResponse {
  const answers = (data.answers || []).map((a) => ({
    questionId: a.questionId || "",
    order: a.order ?? 0,
    question: a.question || "",
    score: a.score ?? 0,
    answer: a.answer || "",
  }));

  return {
    id,
    deviceId: data.deviceId || "",
    userEmail: data.userEmail || "",
    phase: data.phase === "before" || data.phase === "after" ? data.phase : null,
    sessionId: data.sessionId || "",
    submittedAt: data.submittedAt?.toMillis?.() ?? 0,
    questionCount: data.questionCount ?? answers.length,
    totalScore: data.totalScore ?? 0,
    maxScore: data.maxScore ?? 0,
    answers,
  };
}

function fromSnapshot(snap: QuerySnapshot): DeviceResponse[] {
  return snap.docs
    .map((d) => toResponse(d.id, d.data() as ResponseDoc))
    .sort((a, b) => b.submittedAt - a.submittedAt);
}

type Listener = (responses: DeviceResponse[]) => void;
type ErrorListener = (error: Error) => void;

/** Live list of every response, newest first. Admin only. */
export function subscribeAllResponses(onChange: Listener, onError: ErrorListener) {
  const db = getFirebaseDb();
  return onSnapshot(
    collection(db, COLLECTION),
    (snap) => onChange(fromSnapshot(snap)),
    onError,
  );
}

/**
 * Live list of responses the device uploaded while signed in as this email.
 * The where() clause is required: the security rules only allow reading
 * your own responses, and Firestore rejects queries that could return others.
 */
export function subscribeMyResponses(
  email: string,
  onChange: Listener,
  onError: ErrorListener,
) {
  const db = getFirebaseDb();
  return onSnapshot(
    query(collection(db, COLLECTION), where("userEmail", "==", email)),
    (snap) => onChange(fromSnapshot(snap)),
    onError,
  );
}

export async function deleteResponse(id: string): Promise<void> {
  const db = getFirebaseDb();
  await deleteDoc(doc(db, COLLECTION, id));
}

export function scorePercent(r: DeviceResponse): number {
  return r.maxScore > 0 ? Math.round((r.totalScore / r.maxScore) * 100) : 0;
}

export function formatSubmitted(ms: number): string {
  if (!ms) return "Time pending";
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(ms));
}

export function phaseLabel(phase: ResponsePhase | null): string {
  if (phase === "before") return "Before speaking";
  if (phase === "after") return "After speaking";
  return "No phase";
}

/**
 * Groups responses into Before/After sessions by sessionId, oldest first.
 * Responses without a sessionId (older firmware) each become their own session.
 */
export function buildSessions(responses: DeviceResponse[]): SpeakingSession[] {
  const map = new Map<string, SpeakingSession>();

  for (const r of responses) {
    const key = r.sessionId ? `${r.userEmail}|${r.sessionId}` : `single|${r.id}`;
    let session = map.get(key);
    if (!session) {
      session = {
        sessionId: r.sessionId || r.id,
        userEmail: r.userEmail,
        before: null,
        after: null,
        startedAt: r.submittedAt,
      };
      map.set(key, session);
    }
    session.startedAt = Math.min(session.startedAt || r.submittedAt, r.submittedAt);

    // A repeated phase keeps the newest run.
    if (r.phase === "after") {
      if (!session.after || r.submittedAt > session.after.submittedAt) session.after = r;
    } else if (r.phase === "before") {
      if (!session.before || r.submittedAt > session.before.submittedAt) session.before = r;
    }
  }

  return [...map.values()]
    .filter((s) => s.before || s.after)
    .sort((a, b) => a.startedAt - b.startedAt);
}

export interface QuestionComparison {
  questionId: string;
  question: string;
  order: number;
  before: number | null;
  after: number | null;
}

/** Per-question Before vs After scores inside one session, in dashboard order. */
export function compareSession(session: SpeakingSession): QuestionComparison[] {
  const rows = new Map<string, QuestionComparison>();
  const add = (r: DeviceResponse | null, side: "before" | "after") => {
    for (const a of r?.answers || []) {
      const row = rows.get(a.questionId) || {
        questionId: a.questionId,
        question: a.question,
        order: a.order,
        before: null,
        after: null,
      };
      row[side] = a.score;
      rows.set(a.questionId, row);
    }
  };
  add(session.before, "before");
  add(session.after, "after");
  return [...rows.values()].sort((a, b) => a.order - b.order);
}

export interface QuestionTrend {
  questionId: string;
  question: string;
  order: number;
  beforeAvg: number | null;
  afterAvg: number | null;
  beforeCount: number;
  afterCount: number;
}

/** Average score per question across every Before run and every After run. */
export function questionTrends(responses: DeviceResponse[]): QuestionTrend[] {
  const acc = new Map<
    string,
    { question: string; order: number; b: number[]; a: number[] }
  >();
  for (const r of responses) {
    if (!r.phase) continue;
    for (const ans of r.answers) {
      const row = acc.get(ans.questionId) || {
        question: ans.question,
        order: ans.order,
        b: [],
        a: [],
      };
      (r.phase === "before" ? row.b : row.a).push(ans.score);
      acc.set(ans.questionId, row);
    }
  }
  const avg = (xs: number[]) =>
    xs.length ? Math.round((xs.reduce((s, x) => s + x, 0) / xs.length) * 10) / 10 : null;

  return [...acc.entries()]
    .map(([questionId, row]) => ({
      questionId,
      question: row.question,
      order: row.order,
      beforeAvg: avg(row.b),
      afterAvg: avg(row.a),
      beforeCount: row.b.length,
      afterCount: row.a.length,
    }))
    .sort((a, b) => a.order - b.order);
}

export function toCsv(responses: DeviceResponse[]): string {
  const escape = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const rows = [
    ["responseId", "submittedAt", "userEmail", "deviceId", "phase", "sessionId", "order", "question", "score", "answer", "totalScore", "maxScore"],
  ];
  for (const r of responses) {
    for (const a of r.answers) {
      rows.push([
        r.id,
        r.submittedAt ? new Date(r.submittedAt).toISOString() : "",
        r.userEmail,
        r.deviceId,
        r.phase || "",
        r.sessionId,
        String(a.order),
        a.question,
        String(a.score),
        a.answer,
        String(r.totalScore),
        String(r.maxScore),
      ]);
    }
  }
  return rows.map((row) => row.map(escape).join(",")).join("\n");
}
