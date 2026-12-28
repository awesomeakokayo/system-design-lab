"use client";

import { useEffect, useState } from "react";
import { Bot, CircleAlert, LoaderCircle } from "lucide-react";
import { postJson } from "@/lib/client";

type Feedback = { summary: string; strengths: string[]; gaps: string[]; nextStep: string };

export default function AIReportFeedback({ sessionId }: { sessionId: string }) {
  const [status, setStatus] = useState<{ configured: boolean; provider: string | null; model: string | null } | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [meta, setMeta] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    fetch("/api/ai/status")
      .then((response) => response.json() as Promise<{ status?: { configured: boolean; provider: string | null; model: string | null } }>)
      .then((data) => { if (live && data.status) setStatus(data.status); })
      .catch(() => { if (live) setStatus({ configured: false, provider: null, model: null }); });
    return () => { live = false; };
  }, []);

  async function request() {
    setLoading(true);
    setError(null);
    try {
      const data = await postJson<{ feedback: Feedback; meta?: { model: string; latencyMs: number; estimatedCost: number | null; currency: string | null } }>("/api/interview/ai-feedback", { sessionId });
      setFeedback(data.feedback);
      setMeta(data.meta ? `${data.meta.model} · ${(data.meta.latencyMs / 1000).toFixed(1)}s · estimated ${data.meta.estimatedCost !== null ? `${data.meta.currency} ${data.meta.estimatedCost.toFixed(4)}` : "cost n/a"}` : null);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The AI reviewer is unavailable right now.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="card card-soft stack stack-3">
      <div className="row row-between row-wrap">
        <div className="row" style={{ gap: 8 }}><Bot size={18} aria-hidden="true" /><h2 style={{ fontSize: "1.1rem" }}>Optional AI second opinion</h2></div>
        {status?.configured ? <span className="pill pill-teal">AI configured · {status.provider} · {status.model}</span> : <span className="pill pill-outline">deterministic report only</span>}
      </div>
      {status?.configured ? (
        <>
          <p className="small muted" style={{ maxWidth: "80ch" }}>The AI reviewer receives this scenario&apos;s questions, your saved answers, the verified reference points, and the reference reasoning. It is instructed to judge reasoning, not vocabulary, and not to invent facts. It does not change your rubric scores; treat it as a second reader.</p>
          <button type="button" className="btn btn-outline" onClick={request} disabled={loading} style={{ alignSelf: "flex-start" }}>
            {loading ? <LoaderCircle size={15} className="spin" aria-hidden="true" /> : <Bot size={15} aria-hidden="true" />} {loading ? "Reviewing your interview…" : feedback ? "Request another AI review" : "Request AI qualitative review"}
          </button>
          {error ? <div className="callout bad" role="alert"><CircleAlert size={16} aria-hidden="true" /><div>{error}</div></div> : null}
          {feedback ? (
            <div className="stack stack-3">
              <p className="small" style={{ color: "var(--ink-2)", lineHeight: 1.6 }}><b>Summary:</b> {feedback.summary}</p>
              <div className="grid grid-2" style={{ gap: 14 }}>
                <div><span className="pill pill-good">Strengths</span><ul style={{ margin: "8px 0 0", paddingLeft: 18 }} className="small">{feedback.strengths.map((item) => <li key={item} style={{ marginBottom: 4 }}>{item}</li>)}</ul></div>
                <div><span className="pill pill-warn">Gaps to close</span>{feedback.gaps.length ? <ul style={{ margin: "8px 0 0", paddingLeft: 18 }} className="small">{feedback.gaps.map((item) => <li key={item} style={{ marginBottom: 4 }}>{item}</li>)}</ul> : <p className="small muted" style={{ marginTop: 8 }}>No major gaps identified.</p>}</div>
              </div>
              <p className="small"><b>Next step:</b> {feedback.nextStep}</p>
              {meta ? <p className="tiny muted">AI call: {meta} · recorded in your AI usage ledger; estimated from returned usage tokens, not a provider invoice.</p> : null}
            </div>
          ) : null}
        </>
      ) : (
        <p className="small muted">No AI provider is configured on this server, so this report uses the deterministic rubric only — and it is complete without one. When an administrator configures a provider, an optional qualitative second opinion appears here. Your answers are never sent to an external model unless you click the review button.</p>
      )}
    </section>
  );
}
