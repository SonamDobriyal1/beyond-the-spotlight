"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  createQuestion,
  deleteQuestion,
  listQuestions,
  updateQuestion,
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

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await listQuestions();
      setQuestions(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load questions. Check Firestore rules and indexes.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  function resetForm() {
    setEditingId(null);
    setText("");
    setPointers(EMPTY_POINTERS);
  }

  function startEdit(question: DialQuestion) {
    setEditingId(question.id);
    setText(question.text);
    const next = [...question.dialPointers];
    while (next.length < 4) next.push("");
    setPointers(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function updatePointer(index: number, value: string) {
    setPointers((prev) => prev.map((item, i) => (i === index ? value : item)));
  }

  function addPointerField() {
    setPointers((prev) => [...prev, ""]);
  }

  function removePointerField(index: number) {
    setPointers((prev) =>
      prev.length <= 2 ? prev : prev.filter((_, i) => i !== index),
    );
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!user) return;

    const cleaned = pointers.map((p) => p.trim()).filter(Boolean);
    if (!text.trim()) {
      setError("Question text is required.");
      return;
    }
    if (cleaned.length < 2) {
      setError("Add at least two dial pointers / options.");
      return;
    }

    setSaving(true);
    setError("");
    try {
      if (editingId) {
        await updateQuestion(editingId, { text, dialPointers: cleaned });
      } else {
        await createQuestion(
          { text, dialPointers: cleaned },
          user.email || user.uid,
        );
      }
      resetForm();
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save question.");
    } finally {
      setSaving(false);
    }
  }

  async function onDelete(id: string) {
    const confirmed = window.confirm("Delete this question permanently?");
    if (!confirmed) return;

    setError("");
    try {
      await deleteQuestion(id);
      if (editingId === id) resetForm();
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete question.");
    }
  }

  return (
    <div className="admin-grid">
      <section className="admin-form-panel">
        <h2>{editingId ? "Edit question" : "Upload question"}</h2>
        <p className="section-lead">
          Add a reflection prompt and the dial pointers users will rate against.
        </p>

        <form className="question-form" onSubmit={onSubmit}>
          <label>
            <span>Question</span>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={3}
              placeholder="How strongly do you expect to be judged in this moment?"
              required
            />
          </label>

          <fieldset>
            <legend>Dial options / pointers</legend>
            <p className="field-hint">
              These labels sit around the dial (e.g. Not at all → Extremely).
            </p>
            {pointers.map((pointer, index) => (
              <div className="pointer-row" key={`pointer-${index}`}>
                <input
                  type="text"
                  value={pointer}
                  onChange={(e) => updatePointer(index, e.target.value)}
                  placeholder={`Pointer ${index + 1}`}
                />
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => removePointerField(index)}
                  aria-label={`Remove pointer ${index + 1}`}
                  disabled={pointers.length <= 2}
                >
                  Remove
                </button>
              </div>
            ))}
            <button type="button" className="btn-ghost" onClick={addPointerField}>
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
              <button type="button" className="btn-ghost" onClick={resetForm}>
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

        {loading ? (
          <p className="muted">Loading questions…</p>
        ) : questions.length === 0 ? (
          <p className="muted">No questions yet. Upload the first one.</p>
        ) : (
          <ul className="question-list">
            {questions.map((question) => (
              <li key={question.id}>
                <p className="question-text">{question.text}</p>
                <div className="pointer-chips">
                  {question.dialPointers.map((pointer) => (
                    <span key={`${question.id}-${pointer}`}>{pointer}</span>
                  ))}
                </div>
                <div className="question-actions">
                  <button
                    type="button"
                    className="btn-ghost"
                    onClick={() => startEdit(question)}
                  >
                    Edit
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
