"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  DEVICE_LIMITS,
  createQuestion,
  deleteQuestion,
  listQuestions,
  nextOrder,
  setQuestionActive,
  swapQuestionOrder,
  updateQuestion,
  validateQuestion,
} from "@/lib/questions";
import type { DialQuestion } from "@/lib/types";

const EMPTY_POINTERS = ["", "", "", ""];

export function QuestionManager() {
  const { user } = useAuth();
  const [questions, setQuestions] = useState<DialQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [pointers, setPointers] = useState<string[]>(EMPTY_POINTERS);
  const [order, setOrder] = useState(1);
  const [active, setActive] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await listQuestions();
      setQuestions(data);
      return data;
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load questions. Check Firestore rules and indexes.",
      );
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    listQuestions()
      .then((data) => {
        if (cancelled) return;
        setQuestions(data);
        setOrder(nextOrder(data));
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Could not load questions.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const activeCount = questions.filter((q) => q.active).length;

  function resetForm(list: DialQuestion[] = questions) {
    setEditingId(null);
    setText("");
    setPointers(EMPTY_POINTERS);
    setOrder(nextOrder(list));
    setActive(true);
  }

  function startEdit(question: DialQuestion) {
    setEditingId(question.id);
    setText(question.text);
    const next = [...question.dialPointers];
    while (next.length < 2) next.push("");
    setPointers(next);
    setOrder(question.order < 1000 ? question.order : nextOrder(questions));
    setActive(question.active);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function updatePointer(index: number, value: string) {
    setPointers((prev) => prev.map((item, i) => (i === index ? value : item)));
  }

  function addPointerField() {
    setPointers((prev) =>
      prev.length >= DEVICE_LIMITS.maxPointers ? prev : [...prev, ""],
    );
  }

  function removePointerField(index: number) {
    setPointers((prev) =>
      prev.length <= DEVICE_LIMITS.minPointers ? prev : prev.filter((_, i) => i !== index),
    );
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!user) return;

    const input = { text, dialPointers: pointers, order, active };
    const problem = validateQuestion(input);
    if (problem) {
      setError(problem);
      return;
    }
    if (!editingId && active && activeCount >= DEVICE_LIMITS.maxQuestions) {
      setError(`The device loads at most ${DEVICE_LIMITS.maxQuestions} active questions.`);
      return;
    }

    setSaving(true);
    setError("");
    try {
      if (editingId) {
        await updateQuestion(editingId, input);
      } else {
        await createQuestion(input, user.email || user.uid);
      }
      resetForm(await refresh());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save question.");
    } finally {
      setSaving(false);
    }
  }

  async function runAction(action: () => Promise<void>, failure: string) {
    setError("");
    try {
      await action();
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : failure);
    }
  }

  async function onDelete(id: string) {
    const confirmed = window.confirm("Delete this question permanently?");
    if (!confirmed) return;
    await runAction(async () => {
      await deleteQuestion(id);
      if (editingId === id) resetForm();
    }, "Could not delete question.");
  }

  function onMove(index: number, direction: -1 | 1) {
    const other = questions[index + direction];
    if (!other) return;
    const current = questions[index];
    // Questions created before `order` existed share 1000; give them real slots first.
    if (current.order === other.order) {
      void runAction(
        () =>
          swapQuestionOrder(
            { ...current, order: index + 1 },
            { ...other, order: index + 1 + direction },
          ),
        "Could not reorder questions.",
      );
      return;
    }
    void runAction(() => swapQuestionOrder(current, other), "Could not reorder questions.");
  }

  return (
    <div className="admin-grid">
      <section className="admin-form-panel">
        <h2>{editingId ? "Edit question" : "Upload question"}</h2>
        <p className="section-lead">
          Add a reflection prompt and the dial pointers users will rate against.
          The device scores pointer 1 as 1, pointer 2 as 2, and so on.
        </p>

        <form className="question-form" onSubmit={onSubmit}>
          <label>
            <span>Question</span>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={3}
              maxLength={DEVICE_LIMITS.maxQuestionLength}
              placeholder="How strongly do you expect to be judged in this moment?"
              required
            />
            <span className="field-hint">
              {text.trim().length} / {DEVICE_LIMITS.maxQuestionLength} characters
            </span>
          </label>

          <label>
            <span>Order on the device</span>
            <input
              type="number"
              min={1}
              step={1}
              value={order}
              onChange={(e) => setOrder(Number(e.target.value))}
              required
            />
          </label>

          <label style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
            <input
              type="checkbox"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
              style={{ width: "auto" }}
            />
            <span>Show this question on the device</span>
          </label>

          <fieldset>
            <legend>Dial options / pointers</legend>
            <p className="field-hint">
              These labels sit around the dial (e.g. Not at all → Extremely).
              Up to {DEVICE_LIMITS.maxPointers}; keep each under{" "}
              {DEVICE_LIMITS.pointerFitsOled} characters to fit the OLED.
            </p>
            {pointers.map((pointer, index) => (
              <div className="pointer-row" key={`pointer-${index}`}>
                <input
                  type="text"
                  value={pointer}
                  maxLength={DEVICE_LIMITS.maxPointerLength}
                  onChange={(e) => updatePointer(index, e.target.value)}
                  placeholder={`Pointer ${index + 1} (score ${index + 1})`}
                />
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => removePointerField(index)}
                  aria-label={`Remove pointer ${index + 1}`}
                  disabled={pointers.length <= DEVICE_LIMITS.minPointers}
                >
                  Remove
                </button>
                {pointer.trim().length > DEVICE_LIMITS.pointerFitsOled && (
                  <span className="field-hint">
                    {pointer.trim().length} characters; the OLED will cut this off.
                  </span>
                )}
              </div>
            ))}
            <button
              type="button"
              className="btn-ghost"
              onClick={addPointerField}
              disabled={pointers.length >= DEVICE_LIMITS.maxPointers}
            >
              + Add pointer
            </button>
          </fieldset>

          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}

          <div className="form-actions">
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving
                ? "Saving…"
                : editingId
                  ? "Save changes"
                  : "Upload question"}
            </button>
            {editingId && (
              <button type="button" className="btn-ghost" onClick={() => resetForm()}>
                Cancel edit
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="admin-list-panel">
        <div className="list-heading">
          <h2>Questions</h2>
          <button type="button" className="btn-ghost" onClick={() => refresh()}>
            Refresh
          </button>
        </div>
        <p className="field-hint" style={{ marginBottom: "1rem" }}>
          {activeCount} of {questions.length} shown on the device, in this order.
        </p>

        {loading ? (
          <p className="muted">Loading questions…</p>
        ) : questions.length === 0 ? (
          <p className="muted">No questions yet. Upload the first one.</p>
        ) : (
          <ul className="question-list">
            {questions.map((question, index) => (
              <li key={question.id} style={question.active ? undefined : { opacity: 0.6 }}>
                <div className="dash-card-top" style={{ marginBottom: "0.5rem" }}>
                  <span className="studio-pill studio-pill--purple">
                    {question.order < 1000 ? `#${question.order}` : "No order"}
                  </span>
                  <span
                    className={`studio-pill ${question.active ? "studio-pill--green" : "studio-pill--gray"}`}
                  >
                    {question.active ? "On device" : "Hidden"}
                  </span>
                </div>
                <p className="question-text">{question.text}</p>
                <div className="pointer-chips">
                  {question.dialPointers.map((pointer, i) => (
                    <span key={`${question.id}-${i}`}>
                      {i + 1}. {pointer}
                    </span>
                  ))}
                </div>
                <div className="question-actions">
                  <button
                    type="button"
                    className="btn-ghost"
                    onClick={() => onMove(index, -1)}
                    disabled={index === 0}
                    aria-label="Move up"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    className="btn-ghost"
                    onClick={() => onMove(index, 1)}
                    disabled={index === questions.length - 1}
                    aria-label="Move down"
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    className="btn-ghost"
                    onClick={() => startEdit(question)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn-ghost"
                    onClick={() =>
                      void runAction(
                        () => setQuestionActive(question.id, !question.active),
                        "Could not update question.",
                      )
                    }
                  >
                    {question.active ? "Hide" : "Show"}
                  </button>
                  <button
                    type="button"
                    className="btn-danger"
                    onClick={() => onDelete(question.id)}
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
