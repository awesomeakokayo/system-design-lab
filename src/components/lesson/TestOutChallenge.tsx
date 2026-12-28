"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, CircleAlert, CircleCheck, ListChecks, LoaderCircle, RotateCcw } from "lucide-react";
import type { Lesson } from "@/content/types";
import { isOpenQuestion, type EvaluationResult } from "@/lib/learning";
import { postJson } from "@/lib/client";

type TestOutResponse = {
  lessonId: string;
  passed: boolean;
  score: number;
  passScore: number;
  message: string;
  results: { questionId: string; conceptId: string; type: string; evaluation: EvaluationResult }[];
};

export default function TestOutChallenge({ lesson, nextLesson }: { lesson: Lesson; nextLesson: { id: string; title: string } | null }) {
  const [selected, setSelected] = useState<Record<string, string[]>>({});
  const [texts, setTexts] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TestOutResponse | null>(null);

  const allAnswered = lesson.questions.every((q) => (isOpenQuestion(q) ? (texts[q.id] ?? "").trim().length >= 15 : (selected[q.id]?.length ?? 0) > 0));

  function choose(questionId: string, optionId: string, multi: boolean) {
    if (result) return;
    setSelected((current) => {
      const existing = current[questionId] ?? [];
      if (multi) return { ...current, [questionId]: existing.includes(optionId) ? existing.filter((id) => id !== optionId) : [...existing, optionId] };
      return { ...current, [questionId]: [optionId] };
    });
  }

  async function submit() {
    setSubmitting(true);
    setError(null);
    try {
      const data = await postJson<TestOutResponse>("/api/progress/testout", {
        lessonId: lesson.id,
        answers: lesson.questions.map((q) => ({ questionId: q.id, answer: isOpenQuestion(q) ? { text: texts[q.id] ?? "" } : { selected: selected[q.id] ?? [] } })),
      });
      setResult(data);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not submit the challenge.");
    } finally {
      setSubmitting(false);
    }
  }

  function retry() {
    setResult(null);
    setSelected({});
    setTexts({});
    setError(null);
  }

  return (
    <div className="page page-narrow" style={{ paddingTop: 20 }}>
      <div className="row row-between row-wrap" style={{ marginBottom: 18 }}>
        <Link href={`/learn/lessons/${lesson.id}`} className="btn btn-ghost btn-sm"><ArrowLeft size={15} aria-hidden="true" /> Back to lesson</Link>
        <span className="pill pill-accent"><ListChecks size={12} aria-hidden="true" /> Test-out challenge</span>
      </div>

      <div className="stack stack-5">
        <header className="stack stack-2">
          <span className="eyebrow">Skip what you can already defend</span>
          <h1 style={{ fontSize: "clamp(1.9rem, 3.4vw, 2.8rem)" }}>{lesson.title}</h1>
          <p className="lead">Answer {lesson.questions.length} questions without the lesson. Score {Math.round(0.75 * 100)}% or higher to skip ahead.</p>
        </header>

        {result ? (
          <div className={`feedback-panel ${result.passed ? "good" : "bad"}`} role="status">
            <div className="feedback-head">
              {result.passed ? <CircleCheck size={19} aria-hidden="true" /> : <CircleAlert size={19} aria-hidden="true" />}
              {result.passed ? "Test-out passed" : "Not passed this time"} — {Math.round(result.score * 100)}% <span className="mono tiny" style={{ marginLeft: "auto" }}>pass mark {Math.round(result.passScore * 100)}%</span>
            </div>
            <div className="feedback-body">
              <p>{result.message}</p>
              <div className="row row-wrap">
                {result.passed ? (
                  <>
                    {nextLesson ? <Link href={`/learn/lessons/${nextLesson.id}`} className="btn btn-primary">Next lesson: {nextLesson.title} <ArrowRight size={15} aria-hidden="true" /></Link> : null}
                    <Link href="/learn" className="btn btn-outline">Back to curriculum</Link>
                    <Link href="/dashboard" className="btn btn-ghost">Dashboard</Link>
                  </>
                ) : (
                  <>
                    <Link href={`/learn/lessons/${lesson.id}`} className="btn btn-primary"><ArrowLeft size={15} aria-hidden="true" /> Study the lesson</Link>
                    <button type="button" className="btn btn-outline" onClick={retry}><RotateCcw size={15} aria-hidden="true" /> Try the challenge again</button>
                  </>
                )}
              </div>
              <p className="tiny muted">A test-out is one piece of evidence toward mastery. Concepts still require later recall and application to reach “demonstrated”; the review ladder has been scheduled for you.</p>
            </div>
          </div>
        ) : (
          <div className="callout info">
            <CircleAlert size={17} aria-hidden="true" />
            <div><b>Closed-book.</b> No hints until you submit. Every question gets feedback.</div>
          </div>
        )}

        {lesson.questions.map((question, index) => {
          const evaluation = result?.results.find((item) => item.questionId === question.id)?.evaluation;
          const open = isOpenQuestion(question);
          const selectedHere = selected[question.id] ?? [];
          return (
            <article key={question.id} className="card">
              <div className="row row-between row-wrap" style={{ marginBottom: 10 }}>
                <span className="pill pill-teal">Question {String(index + 1).padStart(2, "0")} · {question.type === "multi" ? "Select all that apply" : open ? "Written response" : "Choose one"}</span>
                {evaluation ? <span className={`pill ${evaluation.isCorrect ? "pill-good" : "pill-warn"}`}>{evaluation.isCorrect ? <Check size={12} aria-hidden="true" /> : null}{evaluation.isCorrect ? "Correct" : `Coverage ${Math.round(evaluation.score * 100)}%`}</span> : null}
              </div>
              {question.scenario ? <p className="small" style={{ background: "var(--surface-2)", borderRadius: 10, padding: "10px 12px", marginBottom: 11, color: "var(--ink-2)" }}>{question.scenario}</p> : null}
              <h2 style={{ fontSize: "1.08rem", lineHeight: 1.45, letterSpacing: "-0.015em", marginBottom: 14 }}>{question.prompt}</h2>

              {open ? (
                <div className="stack stack-2">
                  <textarea className="textarea" style={{ minHeight: 140 }} value={texts[question.id] ?? ""} onChange={(event) => setTexts((current) => ({ ...current, [question.id]: event.target.value }))} disabled={Boolean(result)} placeholder="Explain the mechanism and why it matters in your own words." maxLength={6000} aria-label="Your explanation" />
                  {evaluation?.rubric ? (
                    <div className="stack stack-2">
                      <div className="chips">{evaluation.rubric.criteria.map((criterion) => <span key={criterion.id} className={`pill ${criterion.met ? "pill-good" : "pill-warn"}`}>{criterion.met ? <Check size={11} aria-hidden="true" /> : null}{criterion.label}</span>)}</div>
                      <div className="callout"><CircleAlert size={16} aria-hidden="true" /><div><b>Reference answer:</b> {evaluation.feedback.correct}</div></div>
                      <p className="small muted"><b>Production:</b> {evaluation.feedback.production}</p>
                      <p className="small muted"><b>Interview framing:</b> {evaluation.feedback.interview}</p>
                    </div>
                  ) : null}
                </div>
              ) : (
                <div className="stack stack-2" role={question.type === "multi" ? "group" : "radiogroup"}>
                  {question.options?.map((option) => {
                    const chosen = selectedHere.includes(option.id);
                    const isCorrectOption = Boolean(evaluation?.correctAnswer?.includes(option.id));
                    const cls = evaluation ? (isCorrectOption ? "correct" : chosen ? "incorrect" : "") : chosen ? "selected" : "";
                    return (
                      <div key={option.id}>
                        <button type="button" className={`answer-option ${question.type === "multi" ? "multi" : ""} ${cls}`} disabled={Boolean(result)} onClick={() => choose(question.id, option.id, question.type === "multi")} aria-pressed={chosen}>
                          <span className="marker" aria-hidden="true">{evaluation && isCorrectOption ? <Check size={13} /> : chosen ? (question.type === "multi" ? <Check size={13} /> : option.id.toUpperCase()) : option.id.toUpperCase()}</span>
                          <span>{option.text}</span>
                        </button>
                        {evaluation && (chosen || isCorrectOption) && question.explanation.options?.[option.id] ? (
                          <div className={`option-feedback ${isCorrectOption ? "good" : "bad"}`}>{question.explanation.options[option.id]}</div>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              )}

              {evaluation ? (
                <div className="stack stack-2" style={{ marginTop: 12 }}>
                  {!open ? <p className="small" style={{ color: "var(--ink-2)", background: "var(--surface-2)", borderRadius: 10, padding: "10px 12px" }}><b>Why:</b> {evaluation.feedback.correct}</p> : null}
                  <p className="small muted"><b>Concept:</b> {evaluation.feedback.concept}</p>
                  <p className="small muted"><b>Production:</b> {evaluation.feedback.production}</p>
                  <p className="small muted"><b>Interview framing:</b> {evaluation.feedback.interview}</p>
                </div>
              ) : null}
            </article>
          );
        })}

        {error ? <div className="callout bad" role="alert"><CircleAlert size={17} aria-hidden="true" /><div>{error}</div></div> : null}

        {!result ? (
          <div className="card card-dark row row-between row-wrap" style={{ alignItems: "center", gap: 16 }}>
            <div>
              <b style={{ color: "#fff", fontSize: "0.95rem" }}>{allAnswered ? "Ready to submit" : "Answer every question first"}</b>
              <p className="small" style={{ color: "#9db2c4", marginTop: 3 }}>{lesson.questions.length} questions · pass mark {Math.round(0.75 * 100)}%</p>
            </div>
            <button type="button" className="btn btn-lime btn-lg" onClick={submit} disabled={!allAnswered || submitting}>
              {submitting ? <LoaderCircle size={17} className="spin" aria-hidden="true" /> : <CircleCheck size={17} aria-hidden="true" />} {submitting ? "Scoring…" : "Submit test-out challenge"}
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
