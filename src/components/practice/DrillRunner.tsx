"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, CheckCircle2, CircleAlert, ListChecks, Shuffle } from "lucide-react";
import type { Question } from "@/content/types";
import QuestionCard from "@/components/lesson/QuestionCard";

export default function DrillRunner({ questions, modeLabel }: { questions: Question[]; modeLabel: string }) {
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<Record<string, boolean>>({});
  const [done, setDone] = useState(false);
  const question = questions[index];
  const currentGraded = question ? Object.prototype.hasOwnProperty.call(results, question.id) : false;
  const answeredCount = questions.filter((q) => Object.prototype.hasOwnProperty.call(results, q.id)).length;
  const correctCount = questions.filter((q) => results[q.id] === true).length;

  if (done || !question) {
    const pct = questions.length ? Math.round((correctCount / questions.length) * 100) : 0;
    return (
      <div className="stack stack-5">
        <section className="card card-dark" style={{ padding: "clamp(24px, 4vw, 40px)" }}>
          <span className="pill pill-lime"><CheckCircle2 size={13} aria-hidden="true" /> {modeLabel} complete</span>
          <h1 className="display" style={{ color: "#fff", fontSize: "clamp(2.2rem, 4.5vw, 3.7rem)", lineHeight: 1, marginTop: 14 }}>{correctCount} of {questions.length} <em style={{ color: "var(--lime)" }}>correct.</em></h1>
          <p style={{ color: "#c9d7e3", marginTop: 12, maxWidth: "62ch" }}>
            {pct >= 80 ? "Strong recall. New scenarios and spaced reviews will strengthen these ideas further." : pct >= 50 ? "A reasonable pass. Revisit the explanations you missed, then try them again in a lesson or review." : "This set found gaps. Revisit the lessons, then let spaced review bring them back."}
          </p>
          <div className="row row-wrap" style={{ marginTop: 18 }}>
            <Link href="/practice" className="btn btn-lime">Practice hub <ArrowRight size={16} aria-hidden="true" /></Link>
            <Link href="/practice/drill?mode=mixed" className="btn" style={{ background: "rgba(255,255,255,.08)", color: "#fff", borderColor: "rgba(255,255,255,.14)" }}><Shuffle size={15} aria-hidden="true" /> Another mixed set</Link>
            <Link href="/dashboard" className="btn btn-ghost" style={{ color: "#dce7f1" }}>Dashboard</Link>
          </div>
        </section>
        <section className="card">
          <h2 style={{ fontSize: "1.1rem", marginBottom: 10 }}>Question results</h2>
          <div className="stack stack-2">
            {questions.map((q, i) => (
              <div key={q.id} className="row row-start" style={{ gap: 9, paddingBottom: 9, borderBottom: i < questions.length - 1 ? "1px solid var(--line)" : "none" }}>
                {results[q.id] ? <CheckCircle2 size={16} style={{ color: "var(--green)", flexShrink: 0, marginTop: 3 }} aria-hidden="true" /> : <CircleAlert size={16} style={{ color: "var(--red)", flexShrink: 0, marginTop: 3 }} aria-hidden="true" />}
                <div><b style={{ fontSize: "0.86rem" }}>{i + 1}. {q.prompt.length > 130 ? `${q.prompt.slice(0, 130)}…` : q.prompt}</b><div className="tiny muted" style={{ marginTop: 2 }}>{results[q.id] ? "Correct" : "Incorrect or incomplete"} · {q.type === "short" ? "written explanation" : q.type === "multi" ? "multiple select" : "objective"}</div></div>
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="stack stack-4">
      <div className="row row-between row-wrap">
        <span className="pill pill-teal"><ListChecks size={12} aria-hidden="true" /> {modeLabel} · question {index + 1} of {questions.length}</span>
        <span className="pill pill-outline">{correctCount} correct so far · {answeredCount} checked</span>
      </div>
      <div className="progress thin"><span className="teal" style={{ width: `${((index + (currentGraded ? 1 : 0)) / questions.length) * 100}%` }} /></div>
      <QuestionCard key={`${question.id}-${index}`} question={question} index={index} attemptKind="drill" onGraded={(id, correct) => setResults((current) => (Object.prototype.hasOwnProperty.call(current, id) ? current : { ...current, [id]: correct }))} />
      <div className="row row-between row-wrap">
        <span className="small muted">{currentGraded ? "Feedback read? Move on when you are ready." : "Submit an answer to unlock the next question."}</span>
        <button className="btn btn-primary btn-lg" type="button" onClick={() => (index >= questions.length - 1 ? setDone(true) : setIndex(index + 1))} disabled={!currentGraded}>
          {index >= questions.length - 1 ? "See my drill summary" : "Next question"} <ArrowRight size={17} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
