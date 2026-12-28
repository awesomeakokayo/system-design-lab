"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Check, CheckCircle2, CircleAlert, Clock, Lightbulb, LoaderCircle, RotateCcw } from "lucide-react";
import { formatInterval, MASTERY_LABELS, REVIEW_GRADES, type EvaluationResult, type MasterySnapshot, type ReviewGrade } from "@/lib/learning";
import { postJson } from "@/lib/client";

export type ReviewItem = {
  conceptId: string;
  conceptName: string;
  moduleId: string;
  mode: "recall" | "mcq";
  prompt: string;
  scenario?: string;
  options?: { id: string; text: string }[];
  questionId?: string;
  questionType?: "mcq" | "multi" | "scenario" | "short" | "recall";
  dueAt: string;
  isOverdue: boolean;
  state: keyof typeof MASTERY_LABELS;
  strength: number;
  intervalDays: number;
  reviewCount: number;
};

type RubricEval = { score: number; passed: boolean; criteria: { id: string; label: string; met: boolean }[]; recognized: string[]; missed: string[] };
type Outcome = { conceptId: string; conceptName: string; mode: "recall" | "mcq"; grade: ReviewGrade; previousIntervalDays: number; newIntervalDays: number; nextDueAt: string; mastery: MasterySnapshot };

export default function ReviewSession({ items }: { items: ReviewItem[] }) {
  const [index, setIndex] = useState(0);
  const [step, setStep] = useState<"answer" | "grade" | "result" | "done">("answer");
  const [text, setText] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [recallCheck, setRecallCheck] = useState<{ evaluation: RubricEval; keyIdeas: string[] } | null>(null);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [evaluation, setEvaluation] = useState<EvaluationResult | null>(null);
  const [keyIdeas, setKeyIdeas] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [outcomes, setOutcomes] = useState<Outcome[]>([]);

  const item = items[index];
  const total = items.length;

  function resetForNext() {
    setText("");
    setSelected([]);
    setRecallCheck(null);
    setOutcome(null);
    setEvaluation(null);
    setError(null);
    setStep("answer");
  }

  async function checkRecall() {
    if (!item || text.trim().length < 10) return;
    setLoading(true);
    setError(null);
    try {
      const data = await postJson<{ evaluation: RubricEval; keyIdeas: string[] }>("/api/review/recall", { conceptId: item.conceptId, text });
      setRecallCheck(data);
      setKeyIdeas(data.keyIdeas);
      setStep("grade");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not check the recall rubric.");
    } finally {
      setLoading(false);
    }
  }

  async function gradeRecall(grade: ReviewGrade) {
    if (!item) return;
    setLoading(true);
    setError(null);
    try {
      const data = await postJson<{ outcome: Outcome; rubric: RubricEval }>("/api/review/submit", { mode: "recall", conceptId: item.conceptId, text, grade });
      setOutcome({ ...data.outcome, conceptName: item.conceptName, mode: "recall" });
      setOutcomes((current) => [...current, { ...data.outcome, conceptName: item.conceptName, mode: "recall" }]);
      setStep("result");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not record the review.");
    } finally {
      setLoading(false);
    }
  }

  async function submitMcq() {
    if (!item || !item.questionId || selected.length === 0) return;
    setLoading(true);
    setError(null);
    try {
      const data = await postJson<{ outcome: Outcome; evaluation: EvaluationResult }>("/api/review/submit", { mode: "mcq", conceptId: item.conceptId, questionId: item.questionId, selected });
      setOutcome({ ...data.outcome, conceptName: item.conceptName, mode: "mcq" });
      setEvaluation(data.evaluation);
      setKeyIdeas([item.conceptName]);
      setOutcomes((current) => [...current, { ...data.outcome, conceptName: item.conceptName, mode: "mcq" }]);
      setStep("result");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not submit the review check.");
    } finally {
      setLoading(false);
    }
  }

  function nextItem() {
    if (index >= total - 1) {
      setStep("done");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      setIndex(index + 1);
      resetForNext();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function chooseOption(id: string) {
    if (item?.questionType === "multi") {
      setSelected((current) => (current.includes(id) ? current.filter((x) => x !== id) : [...current, id]));
    } else {
      setSelected([id]);
    }
  }

  if (step === "done") {
    const average = outcomes.length ? outcomes.reduce((sum, o) => sum + o.grade, 0) / outcomes.length : 0;
    return (
      <div className="stack stack-5">
        <section className="card card-dark" style={{ padding: "clamp(24px, 4vw, 40px)" }}>
          <span className="pill pill-lime"><CheckCircle2 size={13} aria-hidden="true" /> Daily review complete</span>
          <h1 className="display" style={{ color: "#fff", fontSize: "clamp(2.2rem, 4.5vw, 3.8rem)", lineHeight: 0.98, marginTop: 14 }}>You retrieved <em style={{ color: "var(--lime)" }}>{outcomes.length} concept{outcomes.length === 1 ? "" : "s"}.</em></h1>
          <p style={{ color: "#c9d7e3", marginTop: 12, maxWidth: "62ch" }}>
            Average self-grade {average.toFixed(1)} / 4. Your next review dates are saved.
          </p>
          <div className="row row-wrap" style={{ marginTop: 18 }}>
            <Link href="/dashboard" className="btn btn-lime">Back to dashboard <ArrowRight size={16} aria-hidden="true" /></Link>
            <Link href="/practice" className="btn" style={{ background: "rgba(255,255,255,.08)", color: "#fff", borderColor: "rgba(255,255,255,.14)" }}>Practice hub</Link>
          </div>
        </section>
        <section className="card">
          <h2 style={{ fontSize: "1.12rem", marginBottom: 10 }}>What changed</h2>
          <div className="stack" style={{ gap: 0 }}>
            {outcomes.map((entry, i) => (
              <div key={`${entry.conceptId}-${i}`} className="row row-between row-wrap" style={{ gap: 10, padding: "11px 0", borderBottom: i < outcomes.length - 1 ? "1px solid var(--line)" : "none" }}>
                <div>
                  <div className="row row-wrap" style={{ gap: 7 }}><b style={{ fontSize: "0.92rem" }}>{entry.conceptName}</b><span className="pill pill-outline">{entry.mode === "recall" ? "free recall" : "objective check"}</span></div>
                  <div className="tiny muted" style={{ marginTop: 3 }}>Mastery: {MASTERY_LABELS[entry.mastery.state]} · strength {Math.round(entry.mastery.strength)}% · {entry.mastery.evidenceCount} evidence points</div>
                </div>
                <div className="row row-wrap" style={{ gap: 6 }}>
                  <span className={`pill ${entry.grade === 1 ? "pill-bad" : entry.grade === 2 ? "pill-warn" : "pill-good"}`}>{REVIEW_GRADES.find((g) => g.grade === entry.grade)?.label}</span>
                  <span className="mono tiny muted">next in {formatInterval(entry.newIntervalDays)}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  if (!item) return <div className="empty"><p>No reviews due.</p></div>;

  return (
    <div className="stack stack-4">
      <div className="row row-between row-wrap">
        <span className="pill pill-teal"><RotateCcw size={12} aria-hidden="true" /> Daily review · {index + 1} of {total}</span>
        <div className="row row-wrap" style={{ gap: 7 }}>
          <span className="pill pill-outline">{item.mode === "recall" ? "Free recall" : "Objective check"}</span>
          <span className={`pill ${item.state === "needs_revision" ? "pill-bad" : "pill-outline"}`}>{MASTERY_LABELS[item.state]} · strength {Math.round(item.strength)}%</span>
        </div>
      </div>
      <div className="progress thin"><span className="teal" style={{ width: `${((index + (step === "result" ? 1 : 0)) / total) * 100}%` }} /></div>

      <section className="card stage-card">
        <div className="stack stack-4">
          <div>
            <div className="row row-wrap" style={{ gap: 7, marginBottom: 8 }}>
              <span className="pill pill-accent">{item.conceptName}</span>
              {item.isOverdue ? <span className="pill pill-warn"><Clock size={11} aria-hidden="true" /> overdue</span> : null}
            </div>
            {item.scenario ? <p className="small" style={{ background: "var(--surface-2)", border: "1px solid var(--line)", borderRadius: 10, padding: "10px 12px", marginBottom: 10, color: "var(--ink-2)" }}>{item.scenario}</p> : null}
            <h1 style={{ fontSize: "clamp(1.35rem, 2.3vw, 1.85rem)", lineHeight: 1.3 }}>{item.prompt}</h1>
          </div>

          {step === "answer" && item.mode === "recall" ? (
            <>
              <label className="field">
                <span className="field-label">Answer from memory — no notes</span>
                <textarea className="textarea" style={{ minHeight: 180 }} value={text} onChange={(event) => setText(event.target.value)} placeholder="Explain the mechanism in your own words, as if teaching another developer. A concrete example helps." maxLength={6000} />
                <span className="field-hint">There is no model answer yet. Write what you can, then check the rubric cues and grade yourself honestly.</span>
              </label>
              <div className="row row-wrap">
                <button className="btn btn-primary btn-lg" type="button" onClick={checkRecall} disabled={loading || text.trim().length < 10}>
                  {loading ? <LoaderCircle size={17} className="spin" aria-hidden="true" /> : <Check size={17} aria-hidden="true" />} {loading ? "Checking cues…" : "Check my recall"}
                </button>
                <button className="btn btn-ghost" type="button" onClick={() => setText("")} disabled={!text}>Clear</button>
              </div>
            </>
          ) : null}

          {step === "answer" && item.mode === "mcq" ? (
            <>
              <div className="stack stack-2" role={item.questionType === "multi" ? "group" : "radiogroup"} aria-label="Review options">
                {item.options?.map((option) => {
                  const chosen = selected.includes(option.id);
                  return (
                    <button key={option.id} type="button" className={`answer-option ${item.questionType === "multi" ? "multi" : ""} ${chosen ? "selected" : ""}`} onClick={() => chooseOption(option.id)} aria-pressed={chosen}>
                      <span className="marker" aria-hidden="true">{chosen ? <Check size={13} /> : option.id.toUpperCase()}</span>
                      <span>{option.text}</span>
                    </button>
                  );
                })}
              </div>
              <div className="row row-wrap">
                <button className="btn btn-primary btn-lg" type="button" onClick={submitMcq} disabled={loading || selected.length === 0}>
                  {loading ? <LoaderCircle size={17} className="spin" aria-hidden="true" /> : <Check size={17} aria-hidden="true" />} {loading ? "Checking…" : "Submit objective check"}
                </button>
                <span className="small muted">{item.questionType === "multi" ? "Select every correct option. Partial credit does not count as a successful recall." : "The server decides the grade for objective checks."}</span>
              </div>
            </>
          ) : null}

          {step === "grade" && recallCheck ? (
            <>
              <div className="card card-soft stack stack-3">
                <div className="row row-between row-wrap">
                  <b style={{ fontSize: "0.92rem" }}>Ideas detected in your wording</b>
                  <span className="pill pill-outline">{Math.round(recallCheck.evaluation.score * 100)}% of cues met</span>
                </div>
                <div className="chips">
                  {recallCheck.evaluation.criteria.map((criterion) => (
                    <span key={criterion.id} className={`pill ${criterion.met ? "pill-good" : "pill-warn"}`}>{criterion.met ? <Check size={11} aria-hidden="true" /> : <CircleAlert size={11} aria-hidden="true" />}{criterion.label}</span>
                  ))}
                </div>
                <div>
                  <div className="mono tiny muted" style={{ textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 5 }}>Key ideas a strong recall includes</div>
                  <ul style={{ margin: 0, paddingLeft: 18 }} className="small">{recallCheck.keyIdeas.map((idea) => <li key={idea} style={{ marginBottom: 3, color: "var(--ink-2)" }}>{idea}</li>)}</ul>
                </div>
                <p className="field-hint">The cue check looks for key ideas, not perfect wording. Compare honestly and grade what you actually recalled before seeing them.</p>
              </div>
              <div>
                <div className="field-label" style={{ marginBottom: 8 }}>How well did you recall it?</div>
                <div className="grid grid-4" style={{ gap: 8 }}>
                  {REVIEW_GRADES.map((grade) => (
                    <button key={grade.grade} type="button" className="choice-card" onClick={() => gradeRecall(grade.grade as ReviewGrade)} disabled={loading} style={{ textAlign: "left" }}>
                      <b>{grade.label}</b><span>{grade.description}</span>
                    </button>
                  ))}
                </div>
              </div>
              {loading ? <span className="row small muted" style={{ gap: 7 }}><LoaderCircle size={15} className="spin" aria-hidden="true" /> Scheduling next review…</span> : null}
            </>
          ) : null}

          {step === "result" && outcome ? (
            <>
              <div className={`feedback-panel ${outcome.grade === 1 ? "bad" : "good"}`} role="status">
                <div className="feedback-head">
                  {outcome.grade === 1 ? <CircleAlert size={18} aria-hidden="true" /> : <CheckCircle2 size={18} aria-hidden="true" />}
                  {outcome.grade === 1 ? "Recorded as Again — this concept returns soon" : `Recorded as ${REVIEW_GRADES.find((g) => g.grade === outcome.grade)?.label}`}
                  <span className="mono tiny" style={{ marginLeft: "auto" }}>next in {formatInterval(outcome.newIntervalDays)}</span>
                </div>
                <div className="feedback-body">
                  <div className="row row-wrap" style={{ gap: 8 }}>
                    <span className="pill pill-outline">Previous interval: {formatInterval(outcome.previousIntervalDays)}</span>
                    <span className={`pill ${outcome.mastery.state === "needs_revision" ? "pill-bad" : outcome.mastery.state === "demonstrated" ? "pill-good" : "pill-teal"}`}>Mastery: {MASTERY_LABELS[outcome.mastery.state]}</span>
                    <span className="pill pill-outline">Strength {Math.round(outcome.mastery.strength)}%</span>
                  </div>
                  {outcome.mode === "mcq" && evaluation ? (
                    <>
                      <dl className="stack stack-3" style={{ margin: 0 }}>
                        <div className="feedback-row"><dt>Why</dt><dd>{evaluation.feedback.correct}</dd></div>
                        <div className="feedback-row"><dt>Concept</dt><dd>{evaluation.feedback.concept}</dd></div>
                        <div className="feedback-row"><dt>In production</dt><dd>{evaluation.feedback.production}</dd></div>
                        <div className="feedback-row"><dt>In interviews</dt><dd>{evaluation.feedback.interview}</dd></div>
                      </dl>
                      {evaluation.feedback.optionFeedback ? (
                        <div className="stack stack-2">
                          {Object.entries(evaluation.feedback.optionFeedback).map(([id, feedback]) => <div key={id} className={`option-feedback ${(evaluation.correctAnswer ?? []).includes(id) ? "good" : selected.includes(id) ? "bad" : ""}`}><b>{id.toUpperCase()}:</b> {feedback}</div>)}
                        </div>
                      ) : null}
                    </>
                  ) : (
                    <div>
                      <div className="mono tiny muted" style={{ textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 5 }}>Key ideas to keep</div>
                      <ul style={{ margin: 0, paddingLeft: 18 }} className="small">{keyIdeas.map((idea) => <li key={idea} style={{ marginBottom: 3, color: "var(--ink-2)" }}>{idea}</li>)}</ul>
                    </div>
                  )}
                  <p className="tiny muted">The new due date and review history have been saved. Mastery evidence from this review has been applied{outcome.mode === "mcq" ? " — an incorrect objective check counts as a lapse." : "."}</p>
                </div>
              </div>
              <div className="row row-wrap">
                <button className="btn btn-primary btn-lg" type="button" onClick={nextItem}>{index >= total - 1 ? "Finish daily review" : "Next concept"} <ArrowRight size={17} aria-hidden="true" /></button>
                <span className="small muted">{total - index - 1} remaining</span>
              </div>
            </>
          ) : null}

          {error ? <div className="callout bad" role="alert"><CircleAlert size={16} aria-hidden="true" /><div>{error}</div></div> : null}
        </div>
      </section>

      <div className="callout">
        <Lightbulb size={17} aria-hidden="true" />
        <div><b>Why this works:</b> trying to retrieve an answer strengthens memory more than rereading it, especially when the attempt takes effort and feedback follows shortly after. Spacing the attempts over days makes the recall more durable. It is still normal to forget some items — “Again” is information, not failure.</div>
      </div>
    </div>
  );
}
