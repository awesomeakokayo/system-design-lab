"use client";

import { useState } from "react";
import { Check, CircleAlert, CircleCheck, Lightbulb, LoaderCircle, RotateCcw } from "lucide-react";
import type { Question } from "@/content/types";
import { isOpenQuestion, type EvaluationResult } from "@/lib/learning";
import { postJson } from "@/lib/client";

const TYPE_LABEL: Record<string, string> = {
  mcq: "Multiple choice",
  multi: "Select all that apply",
  scenario: "Applied scenario",
  short: "Explain in your own words",
  recall: "Free recall",
};

export default function QuestionCard({
  question,
  index,
  attemptKind = "knowledge_check",
  onGraded,
}: {
  question: Question;
  index: number;
  attemptKind?: "knowledge_check" | "drill";
  onGraded?: (questionId: string, correct: boolean) => void;
}) {
  const open = isOpenQuestion(question);
  const [selected, setSelected] = useState<string[]>([]);
  const [text, setText] = useState("");
  const [confidence, setConfidence] = useState<"low" | "medium" | "high" | null>(null);
  const [result, setResult] = useState<EvaluationResult | null>(null);
  const [repeatNote, setRepeatNote] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSubmit = open ? text.trim().length >= 15 : selected.length > 0;

  function choose(id: string) {
    if (result) return;
    if (question.type === "multi") {
      setSelected((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
    } else {
      setSelected([id]);
    }
  }

  async function submit() {
    if (!canSubmit) return;
    setLoading(true);
    setError(null);
    try {
      const data = await postJson<{ evaluation: EvaluationResult; repeatNote?: string | null }>("/api/quiz/attempt", {
        questionId: question.id,
        attemptKind,
        answer: open ? { text } : { selected },
        confidence: confidence ?? undefined,
      });
      setResult(data.evaluation);
      setRepeatNote(data.repeatNote ?? null);
      onGraded?.(question.id, data.evaluation.isCorrect);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not check that answer.");
    } finally {
      setLoading(false);
    }
  }

  function retry() {
    setResult(null);
    setRepeatNote(null);
    setError(null);
    if (open) setText("");
    else setSelected([]);
  }

  const correctIds = result?.correctAnswer ?? question.correct ?? [];

  return (
    <article className="card card-soft" style={{ padding: "18px 18px 16px" }} aria-label={`Question ${index + 1}`}>
      <div className="row row-between row-wrap" style={{ marginBottom: 9 }}>
        <span className="pill pill-teal">{String(index + 1).padStart(2, "0")} · {TYPE_LABEL[question.type] ?? question.type}</span>
        <span className="row" style={{ gap: 3 }} aria-label={`Difficulty ${question.difficulty} of 3`}>
          {[1, 2, 3].map((level) => <span key={level} style={{ width: 14, height: 4, borderRadius: 9, background: level <= question.difficulty ? "var(--accent)" : "var(--line)" }} />)}
        </span>
      </div>

      {question.scenario ? <p className="small" style={{ background: "var(--surface)", border: "1px solid var(--line)", borderRadius: 10, padding: "10px 12px", marginBottom: 11, color: "var(--ink-2)" }}>{question.scenario}</p> : null}
      <h3 style={{ fontSize: "1.02rem", lineHeight: 1.45, letterSpacing: "-0.012em", marginBottom: 13 }}>{question.prompt}</h3>

      {open ? (
        <div className="stack stack-2">
          <label className="field">
            <span className="sr-only">Your answer</span>
            <textarea
              className="textarea"
              value={text}
              onChange={(event) => setText(event.target.value)}
              disabled={Boolean(result)}
              placeholder="Answer from memory in your own words. Explain the mechanism, not just the name of the concept."
              style={{ minHeight: 120 }}
              maxLength={6000}
            />
          </label>
          <div className="row row-between row-wrap">
            <span className="tiny muted">{text.trim().split(/\s+/).filter(Boolean).length} words {question.minLength ? `· aim for at least ${Math.min(question.minLength, 12)}+` : ""}</span>
          </div>
        </div>
      ) : (
        <div className="stack stack-2" role={question.type === "multi" ? "group" : "radiogroup"} aria-label="Answer options">
          {question.options?.map((option) => {
            const isSelected = selected.includes(option.id);
            const isCorrect = Boolean(result) && correctIds.includes(option.id);
            const isWrongSelected = Boolean(result) && isSelected && !correctIds.includes(option.id);
            const cls = result ? (isCorrect ? "correct" : isWrongSelected ? "incorrect" : "") : isSelected ? "selected" : "";
            return (
              <button key={option.id} type="button" className={`answer-option ${question.type === "multi" ? "multi" : ""} ${cls}`} onClick={() => choose(option.id)} disabled={Boolean(result)} aria-pressed={isSelected} role={question.type === "multi" ? "checkbox" : "radio"} aria-checked={isSelected}>
                <span className="marker" aria-hidden="true">{result && isCorrect ? <Check size={13} /> : isSelected ? (question.type === "multi" ? <Check size={13} /> : option.id.toUpperCase()) : option.id.toUpperCase()}</span>
                <span className="grow">{option.text}</span>
              </button>
            );
          })}
        </div>
      )}

      {!result ? (
        <div className="row row-between row-wrap" style={{ marginTop: 14 }}>
          <div className="row" style={{ gap: 6 }}>
            <span className="tiny muted">Confidence:</span>
            <div className="segmented" style={{ padding: 2 }} role="group" aria-label="Confidence rating">
              {(["low", "medium", "high"] as const).map((level) => (
                <button key={level} type="button" style={{ padding: "4px 8px", fontSize: "0.72rem" }} className={confidence === level ? "active" : ""} aria-pressed={confidence === level} onClick={() => setConfidence(confidence === level ? null : level)}>{level}</button>
              ))}
            </div>
          </div>
          <button className="btn btn-primary" type="button" onClick={submit} disabled={!canSubmit || loading}>
            {loading ? <LoaderCircle size={15} className="spin" aria-hidden="true" /> : <Lightbulb size={15} aria-hidden="true" />}
            {loading ? "Checking…" : open ? "Check my explanation" : "Check answer"}
          </button>
        </div>
      ) : null}

      {error ? <div className="callout bad" role="alert" style={{ marginTop: 12 }}><CircleAlert size={16} aria-hidden="true" /><div>{error}</div></div> : null}

      {result ? (
        <div className="stack stack-3" style={{ marginTop: 14 }}>
          {!open && question.type !== "multi" && question.explanation.options ? (
            <div className="stack stack-2">
              {selected.map((id) => question.explanation.options?.[id] ? (
                <div key={id} className={`option-feedback ${result.isCorrect ? "good" : "bad"}`}><b>Your choice ({id.toUpperCase()}):</b> {question.explanation.options[id]}</div>
              ) : null)}
            </div>
          ) : null}
          {!open && question.type === "multi" && question.explanation.options ? (
            <div className="stack stack-2">
              {question.options?.map((option) => question.explanation.options?.[option.id] ? (
                <div key={option.id} className={`option-feedback ${correctIds.includes(option.id) ? "good" : selected.includes(option.id) ? "bad" : ""}`}><b>{option.id.toUpperCase()} · {correctIds.includes(option.id) ? "Correct option" : "Not part of the answer"}:</b> {question.explanation.options[option.id]}</div>
              ) : null)}
            </div>
          ) : null}

          <div className={`feedback-panel ${result.isCorrect ? "good" : "bad"}`} role="status">
            <div className="feedback-head">
              {result.isCorrect ? <CircleCheck size={18} aria-hidden="true" /> : <CircleAlert size={18} aria-hidden="true" />}
              {result.feedback.headline}
              {open ? <span className="mono tiny" style={{ marginLeft: "auto" }}>{Math.round(result.score * 100)}% of ideas covered</span> : null}
            </div>
            <div className="feedback-body">
              {open && result.rubric ? (
                <div className="stack stack-2">
                  <div className="chips">
                    {result.rubric.criteria.map((criterion) => (
                      <span key={criterion.id} className={`pill ${criterion.met ? "pill-good" : "pill-warn"}`}>{criterion.met ? <Check size={11} aria-hidden="true" /> : null}{criterion.label}</span>
                    ))}
                  </div>
                  <p className="tiny muted">Automated rubric checks whether key ideas appear in any accepted wording; it does not grade style or exact phrasing. Use the missed ideas and the reference answer to judge your explanation honestly.</p>
                </div>
              ) : null}
              <dl className="stack stack-3" style={{ margin: 0 }}>
                <div className="feedback-row"><dt>Why</dt><dd>{result.feedback.correct}</dd></div>
                <div className="feedback-row"><dt>Concept</dt><dd>{result.feedback.concept}</dd></div>
                <div className="feedback-row"><dt>In production</dt><dd>{result.feedback.production}</dd></div>
                <div className="feedback-row"><dt>In interviews</dt><dd>{result.feedback.interview}</dd></div>
              </dl>
              {repeatNote ? <p className="tiny muted">{repeatNote}</p> : null}
            </div>
          </div>
          <div className="row row-wrap">
            <button className="btn btn-outline btn-sm" type="button" onClick={retry}><RotateCcw size={14} aria-hidden="true" /> {open ? "Revise and resubmit" : "Try again"}</button>
            {result.isCorrect ? <span className="small" style={{ color: "var(--green)" }}>Knowledge check answered.</span> : <span className="small muted">Feedback read. Retry if you want to replace the incorrect attempt with a correct one.</span>}
          </div>
        </div>
      ) : null}
    </article>
  );
}
