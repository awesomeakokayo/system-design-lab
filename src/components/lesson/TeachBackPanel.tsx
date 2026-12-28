"use client";

import { useEffect, useState } from "react";
import { Bot, Check, CircleAlert, CircleCheck, LoaderCircle, MessagesSquare, RotateCcw } from "lucide-react";
import type { Lesson } from "@/content/types";
import { postJson } from "@/lib/client";

type DeterministicResult = {
  evaluation: { score: number; passed: boolean; criteria: { id: string; label: string; met: boolean }[]; recognized: string[]; missed: string[] };
  sampleAnswer: string;
  note: string;
};

type AiFeedback = { summary: string; strengths: string[]; gaps: string[]; nextStep: string };

export default function TeachBackPanel({
  lesson,
  onEvaluated,
}: {
  lesson: Lesson;
  onEvaluated: () => void;
}) {
  const [text, setText] = useState("");
  const [result, setResult] = useState<DeterministicResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ai, setAi] = useState<{ configured: boolean; provider: string | null; model: string | null } | null>(null);
  const [aiFeedback, setAiFeedback] = useState<AiFeedback | null>(null);
  const [aiMeta, setAiMeta] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    fetch("/api/ai/status")
      .then((response) => response.json() as Promise<{ status?: { configured: boolean; provider: string | null; model: string | null } }>)
      .then((data) => { if (live && data.status) setAi(data.status); })
      .catch(() => { if (live) setAi({ configured: false, provider: null, model: null }); });
    return () => { live = false; };
  }, []);

  async function evaluate() {
    setLoading(true);
    setError(null);
    try {
      const data = await postJson<DeterministicResult>("/api/teachback", { lessonId: lesson.id, text });
      setResult(data);
      setAiFeedback(null);
      setAiMeta(null);
      if (data.evaluation.passed) onEvaluated();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not evaluate the explanation.");
    } finally {
      setLoading(false);
    }
  }

  async function askAi() {
    setAiLoading(true);
    setAiError(null);
    try {
      const data = await postJson<{ feedback: AiFeedback; meta?: { model: string; latencyMs: number; estimatedCost: number | null; currency: string | null } }>("/api/ai/feedback", {
        kind: "teach_back",
        title: `${lesson.title} — teach-back`,
        context: `${lesson.teachBack.prompt}\nAudience: ${lesson.teachBack.audience}\nLearning objective: ${lesson.objective}`,
        learnerAnswer: text,
        referencePoints: [...lesson.teachBack.rubric.map((criterion) => `${criterion.label}: ${criterion.keywords.flat().slice(0, 5).join(", ")}`), `Sample answer: ${lesson.teachBack.sampleAnswer}`],
      });
      setAiFeedback(data.feedback);
      setAiMeta(data.meta ? `${data.meta.model} · ${(data.meta.latencyMs / 1000).toFixed(1)}s · estimated ${data.meta.estimatedCost !== null ? `${data.meta.currency} ${data.meta.estimatedCost.toFixed(4)}` : "cost n/a"}` : null);
    } catch (caught) {
      setAiError(caught instanceof Error ? caught.message : "AI feedback is unavailable right now.");
    } finally {
      setAiLoading(false);
    }
  }

  function revise() {
    setResult(null);
    setError(null);
    setAiFeedback(null);
    setAiMeta(null);
    setAiError(null);
  }

  return (
    <div className="stack stack-4">
      <div className="callout lime">
        <MessagesSquare size={17} aria-hidden="true" />
        <div><b>Teach it to:</b> {lesson.teachBack.audience}. <span style={{ color: "var(--ink-2)" }}>{lesson.teachBack.prompt}</span></div>
      </div>

      <label className="field">
        <span className="field-label">Your explanation</span>
        <textarea
          className="textarea"
          style={{ minHeight: 170 }}
          value={text}
          onChange={(event) => { setText(event.target.value); if (result) setResult(null); }}
          placeholder="Write as if you were explaining this to another developer. Use a concrete example and name the trade-off."
          maxLength={6000}
          disabled={loading}
        />
        <span className="field-hint">{text.trim().split(/\s+/).filter(Boolean).length} words · conceptual correctness matters, not exact wording. The rubric looks for key ideas in any accepted phrasing; AI feedback (when available) adds a qualitative review.</span>
      </label>

      {error ? <div className="callout bad" role="alert"><CircleAlert size={16} aria-hidden="true" /><div>{error}</div></div> : null}

      {!result ? (
        <div className="row row-wrap">
          <button className="btn btn-primary btn-lg" type="button" onClick={evaluate} disabled={loading || text.trim().length < 20}>
            {loading ? <LoaderCircle size={17} className="spin" aria-hidden="true" /> : <Check size={17} aria-hidden="true" />} {loading ? "Evaluating…" : "Evaluate against the rubric"}
          </button>
          <span className="small muted">Write at least a few sentences first. The sample answer stays hidden until you try.</span>
        </div>
      ) : (
        <>
          <div className={`feedback-panel ${result.evaluation.passed ? "good" : "bad"}`} role="status">
            <div className="feedback-head">
              {result.evaluation.passed ? <CircleCheck size={18} aria-hidden="true" /> : <CircleAlert size={18} aria-hidden="true" />}
              {result.evaluation.passed ? "Explanation meets the rubric" : "Explanation needs another pass"}
              <span className="mono tiny" style={{ marginLeft: "auto" }}>{Math.round(result.evaluation.score * 100)}% of ideas covered</span>
            </div>
            <div className="feedback-body">
              <div className="chips">
                {result.evaluation.criteria.map((criterion) => (
                  <span key={criterion.id} className={`pill ${criterion.met ? "pill-good" : "pill-warn"}`}>{criterion.met ? <Check size={11} aria-hidden="true" /> : <CircleAlert size={11} aria-hidden="true" />}{criterion.label}</span>
                ))}
              </div>
              <p className="small" style={{ color: "var(--ink-2)" }}>{result.note}</p>
            </div>
          </div>

          <details className="card card-soft" open={!result.evaluation.passed} style={{ padding: "13px 16px" }}>
            <summary style={{ cursor: "pointer", fontWeight: 750, fontSize: "0.88rem" }}>Compare with a strong reference explanation</summary>
            <p className="small" style={{ marginTop: 10, color: "var(--ink-2)", lineHeight: 1.65 }}>{result.sampleAnswer}</p>
          </details>

          <div className="card card-soft stack stack-3">
            <div className="row row-between row-wrap">
              <div className="row" style={{ gap: 8 }}><Bot size={17} aria-hidden="true" /><b style={{ fontSize: "0.9rem" }}>Optional AI tutor feedback</b></div>
              {ai?.configured ? <span className="pill pill-teal">AI configured · {ai.provider} · {ai.model}</span> : <span className="pill pill-outline">deterministic mode</span>}
            </div>
            {ai?.configured ? (
              <>
                <p className="small muted">The AI tutor receives only this lesson&apos;s prompt, answer, rubric, and sample answer. It is instructed not to invent facts and to judge reasoning, not wording. Its feedback is supplementary; the rubric above is the primary check.</p>
                <button className="btn btn-outline btn-sm" type="button" onClick={askAi} disabled={aiLoading || text.trim().length < 20} style={{ alignSelf: "flex-start" }}>
                  {aiLoading ? <LoaderCircle size={14} className="spin" aria-hidden="true" /> : <Bot size={14} aria-hidden="true" />} {aiLoading ? "Asking the tutor…" : "Ask for qualitative feedback"}
                </button>
                {aiError ? <div className="callout bad"><CircleAlert size={16} aria-hidden="true" /><div>{aiError}</div></div> : null}
                {aiFeedback ? (
                  <div className="stack stack-3">
                    <p className="small" style={{ color: "var(--ink-2)" }}><b>Summary:</b> {aiFeedback.summary}</p>
                    <div className="grid grid-2" style={{ gap: 12 }}>
                      <div><span className="pill pill-good">Strengths</span><ul style={{ margin: "7px 0 0", paddingLeft: 17 }} className="small">{aiFeedback.strengths.map((s) => <li key={s}>{s}</li>)}</ul></div>
                      <div><span className="pill pill-warn">Gaps</span>{aiFeedback.gaps.length ? <ul style={{ margin: "7px 0 0", paddingLeft: 17 }} className="small">{aiFeedback.gaps.map((g) => <li key={g}>{g}</li>)}</ul> : <p className="small muted" style={{ marginTop: 7 }}>No major gaps identified.</p>}</div>
                    </div>
                    <p className="small"><b>Next step:</b> {aiFeedback.nextStep}</p>
                    {aiMeta ? <p className="tiny muted">AI call: {aiMeta} · recorded in your usage log; estimated, not provider-billed.</p> : null}
                  </div>
                ) : null}
              </>
            ) : (
              <p className="small muted">No AI provider is configured on this server, so feedback uses the deterministic rubric above. The core teach-back still works. When an administrator configures a provider, an optional qualitative review appears here — your answer is never sent to an external model unless you click that button.</p>
            )}
          </div>

          <div className="row row-wrap">
            <button className="btn btn-outline" type="button" onClick={revise}><RotateCcw size={15} aria-hidden="true" /> Revise my explanation</button>
            {result.evaluation.passed ? <span className="small" style={{ color: "var(--green)" }}>Teach-back accepted. Use “Continue” below to save and review.</span> : <span className="small muted">Revise using the missed cues and evaluate again. Teach-back must meet the rubric before you continue.</span>}
          </div>
        </>
      )}
    </div>
  );
}
