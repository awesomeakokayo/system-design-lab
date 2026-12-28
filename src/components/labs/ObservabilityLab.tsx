"use client";

import { useState } from "react";
import { Activity, CircleAlert, CircleCheck, Search } from "lucide-react";
import { recordLabAttempt } from "@/lib/client";

const ROOT_CAUSES = [
  { id: "db", label: "Missing database index on the orders table", detail: "The database is scanning on every checkout." },
  { id: "payment", label: "Payment provider latency with retry amplification and thread-pool exhaustion", detail: "The dependency is slow, and each request retries immediately, consuming shared resources." },
  { id: "cache", label: "Cache stampede on product catalogue keys", detail: "A hot cache key expired and requests are rebuilding it together." },
  { id: "frontend", label: "A slow JavaScript bundle on the checkout page", detail: "The browser is taking too long to become interactive." },
];

const ACTIONS = [
  { id: "tune", label: "Add a database index and increase the connection pool size" },
  { id: "contain", label: "Bound payment calls with timeouts and a circuit breaker, cap jittered retries, and isolate them in a bulkhead" },
  { id: "rollback", label: "Roll back the latest frontend deployment and purge the CDN cache" },
  { id: "restart", label: "Restart every application server and hope the queue clears" },
];

const METRICS = [
  { service: "checkout-api", p95: "1.84 s", before: "240 ms", delta: "+667%", status: "bad" },
  { service: "database", p95: "48 ms", before: "42 ms", delta: "+14%", status: "good" },
  { service: "payment-gateway (external)", p95: "7.20 s", before: "310 ms", delta: "+2223%", status: "bad" },
  { service: "catalogue-api", p95: "92 ms", before: "86 ms", delta: "+7%", status: "good" },
];

export default function ObservabilityLab({ simulationId, embedded = false }: { simulationId: string; embedded?: boolean }) {
  const [cause, setCause] = useState<string>("");
  const [action, setAction] = useState<string>("");
  const [submitted, setSubmitted] = useState(false);
  const [saved, setSaved] = useState<boolean | null>(null);

  const causeCorrect = cause === "payment";
  const actionCorrect = action === "contain";
  const score = (causeCorrect ? 50 : 0) + (actionCorrect ? 50 : 0);

  async function submit() {
    if (!cause || !action) return;
    setSubmitted(true);
    const ok = await recordLabAttempt({
      simulationId,
      score,
      passed: score >= 100,
      summary: `Observability investigation: root cause ${causeCorrect ? "correct" : "incorrect"}, first action ${actionCorrect ? "correct" : "incorrect"}`,
      result: { cause, action, score, passed: score >= 100 },
    });
    setSaved(ok);
  }

  return (
    <div className="stack stack-4">
      {!embedded ? (
        <div>
          <span className="eyebrow">Simulated production dashboard</span>
          <h2 style={{ marginTop: 8 }}>It is 14:32. Checkout latency is spiking. Investigate.</h2>
          <p className="muted small" style={{ marginTop: 6 }}>All values are synthetic teaching data. Read across services, then inspect a trace and logs before deciding.</p>
        </div>
      ) : (
        <div className="callout"><Activity size={17} aria-hidden="true" /><div><b>Production investigation:</b> use the metrics, trace, and logs together. A symptom in checkout is not necessarily a checkout defect.</div></div>
      )}

      <div className="lab-grid-2">
        {METRICS.map((metric) => (
          <div key={metric.service} className={`lab-stat ${metric.status}`}>
            <div className="mono tiny muted" style={{ letterSpacing: "0.06em", textTransform: "uppercase" }}>{metric.service}</div>
            <div className="v" style={{ marginTop: 5 }}>p95 {metric.p95}</div>
            <div className="tiny muted">before {metric.before} · <b style={{ color: metric.status === "bad" ? "var(--red)" : "var(--green)" }}>{metric.delta}</b></div>
          </div>
        ))}
      </div>

      <div className="grid grid-2" style={{ alignItems: "start" }}>
        <div className="card card-soft">
          <div className="row row-between" style={{ marginBottom: 10 }}>
            <h3 style={{ fontSize: "0.94rem" }}>Sample trace — slow POST /checkout</h3>
            <span className="pill pill-bad">trace 9f3a · 7.4 s</span>
          </div>
          <div className="stack stack-2">
            {[
              { name: "edge → checkout-api", time: "8 ms", width: 4, tone: "" },
              { name: "auth.verify", time: "12 ms", width: 5, tone: "" },
              { name: "db: load cart (indexed)", time: "9 ms", width: 4, tone: "" },
              { name: "cache: get shipping quote (hit)", time: "3 ms", width: 3, tone: "" },
              { name: "payment.charge — attempt 1", time: "2,100 ms", width: 28, tone: "bad" },
              { name: "payment.charge — attempt 2 (timeout)", time: "2,100 ms", width: 28, tone: "bad" },
              { name: "payment.charge — attempt 3 (timeout)", time: "2,100 ms", width: 28, tone: "bad" },
              { name: "order insert + response", time: "1,068 ms (queued)", width: 17, tone: "warn" },
            ].map((span) => (
              <div key={span.name} className="row" style={{ gap: 8, fontSize: "0.76rem" }}>
                <span className="grow mono" style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{span.name}</span>
                <div style={{ width: 140, flexShrink: 0 }}><div className={`bar-fill ${span.tone}`} style={{ height: 9, width: `${span.width * 3}%`, borderRadius: 99 }} /></div>
                <span className="mono" style={{ width: 92, textAlign: "right", flexShrink: 0 }}>{span.time}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="card bg-dark" style={{ background: "var(--nav)", color: "#dce7f1" }}>
          <h3 style={{ fontSize: "0.94rem", color: "#fff", marginBottom: 10 }}>Logs (checkout-api, last 5 min)</h3>
          <div className="stack stack-2 mono" style={{ fontSize: "0.69rem", lineHeight: 1.6 }}>
            <div style={{ color: "#9db2c4" }}>14:31:42 WARN payment.charge attempt=1 duration_ms=2000 error=upstream_timeout</div>
            <div style={{ color: "#ffb4a8" }}>14:31:44 WARN payment.charge attempt=2 duration_ms=2000 error=upstream_timeout</div>
            <div style={{ color: "#ffb4a8" }}>14:31:46 WARN payment.charge attempt=3 duration_ms=2000 error=upstream_timeout</div>
            <div style={{ color: "#ffb4a8" }}>14:31:46 ERROR request_timeout route=/checkout elapsed_ms=7400</div>
            <div style={{ color: "#9db2c4" }}>14:31:47 WARN http.worker_pool active=200/200 queued=418</div>
            <div style={{ color: "#ffb4a8" }}>14:31:49 ERROR request_timeout route=/account/orders elapsed_ms=5000 pool_wait_ms=4800</div>
            <div style={{ color: "#9db2c4" }}>14:31:52 INFO db.query_p95_ms=48 active_connections=78</div>
          </div>
        </div>
      </div>

      <div className="callout warn">
        <Search size={17} aria-hidden="true" />
        <div><b>Look for the mechanism, not just the loudest metric.</b> Checkout p95 is high, but the database is healthy and the cache is hitting. What spans dominate the trace, and why is an unrelated endpoint now timing out too?</div>
      </div>

      <div className="card stack stack-4">
        <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
          <legend className="field-label" style={{ marginBottom: 9 }}>1 · Most likely root cause</legend>
          <div className="stack stack-2">
            {ROOT_CAUSES.map((option) => (
              <button key={option.id} type="button" className={`answer-option ${cause === option.id ? "selected" : ""} ${submitted ? (option.id === "payment" ? "correct" : cause === option.id ? "incorrect" : "") : ""}`} onClick={() => !submitted && setCause(option.id)} disabled={submitted} aria-pressed={cause === option.id}>
                <span className="marker" aria-hidden="true">{cause === option.id ? <CircleCheck size={13} /> : null}</span>
                <span><b>{option.label}</b><span className="small muted" style={{ display: "block" }}>{option.detail}</span></span>
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
          <legend className="field-label" style={{ marginBottom: 9 }}>2 · Best first mitigation</legend>
          <div className="stack stack-2">
            {ACTIONS.map((option) => (
              <button key={option.id} type="button" className={`answer-option ${action === option.id ? "selected" : ""} ${submitted ? (option.id === "contain" ? "correct" : action === option.id ? "incorrect" : "") : ""}`} onClick={() => !submitted && setAction(option.id)} disabled={submitted} aria-pressed={action === option.id}>
                <span className="marker" aria-hidden="true">{action === option.id ? <CircleCheck size={13} /> : null}</span>
                <span>{option.label}</span>
              </button>
            ))}
          </div>
        </fieldset>
      </div>

      {submitted ? (
        <div className={`feedback-panel ${score === 100 ? "good" : "bad"}`} role="status">
          <div className="feedback-head">
            {score === 100 ? <CircleCheck size={18} aria-hidden="true" /> : <CircleAlert size={18} aria-hidden="true" />}
            {score === 100 ? "Diagnosis and first move correct — 100%" : `Partly right — ${score}%`}
          </div>
          <div className="feedback-body">
            <p><b>Root cause:</b> the payment provider slowed from ~310 ms to multi-second responses. Checkout retried each call immediately up to three times, so one request spent ~6.3 s inside payment calls and held a worker thread. The shared worker pool saturated (200/200 active, 418 queued), which explains why <code className="mono">/account/orders</code> — whose own database query is fast — also began timing out.</p>
            <p><b>First move:</b> contain the blast radius. Bound calls to the provider with timeouts, open a circuit breaker, cap retries and add exponential backoff with jitter, and isolate payment calls in a bulkhead. Adding a database index or restarting servers does not address a slow external dependency; a frontend rollback would not clear the queue in the backend.</p>
            <p className="small muted">Remember for interviews: use RED metrics (rate, errors, duration) per service, compare p95/p99 before and after, read a trace to find the dominating span, and correlate logs for pool saturation. Alert on symptoms users feel, then use traces to find the cause.</p>
            <p className="tiny muted">{saved === false ? "Could not record attempt." : saved ? "Attempt recorded in lab history." : ""}</p>
          </div>
        </div>
      ) : null}

      <div className="row row-wrap">
        {!submitted ? (
          <button className="btn btn-primary btn-lg" type="button" onClick={submit} disabled={!cause || !action}>Submit investigation <Search size={17} aria-hidden="true" /></button>
        ) : (
          <button className="btn btn-outline" type="button" onClick={() => { setSubmitted(false); setCause(""); setAction(""); setSaved(null); }}>Investigate again</button>
        )}
      </div>
    </div>
  );
}
