"use client";

import { useMemo, useRef, useState } from "react";
import { CircleAlert, Pause, Play, RotateCcw, Save, SkipForward } from "lucide-react";
import { createQueueState, mulberry32, queueBacklog, tickQueue, type QueueConfig, type QueueState } from "@/lib/simulators";
import { recordLabAttempt } from "@/lib/client";

type Preset = Partial<QueueConfig> & { scenario?: string };

export default function QueueLab({ preset, simulationId, embedded = false }: { preset?: Preset; simulationId: string; embedded?: boolean }) {
  const [producers, setProducers] = useState(preset?.producersPerTick ?? 14);
  const [capacity, setCapacity] = useState(preset?.consumerCapacity ?? 10);
  const [maxAttempts, setMaxAttempts] = useState(preset?.maxAttempts ?? 3);
  const [retryDelay, setRetryDelay] = useState(preset?.retryDelayTicks ?? 2);
  const [failurePct, setFailurePct] = useState(Math.round((preset?.failureRate ?? 0.12) * 100));
  const [ackPct, setAckPct] = useState(Math.round((preset?.ackFailureRate ?? 0.08) * 100));
  const [down, setDown] = useState(preset?.down ?? false);
  const [idempotent, setIdempotent] = useState(preset?.idempotentConsumer ?? true);
  const [state, setState] = useState<QueueState>(() => createQueueState());
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState<boolean | null>(null);
  const rng = useRef(mulberry32(1337));

  const config: QueueConfig = {
    producersPerTick: producers,
    consumerCapacity: capacity,
    maxAttempts,
    retryDelayTicks: retryDelay,
    failureRate: Math.min(1, failurePct / 100),
    down,
    idempotentConsumer: idempotent,
    ackFailureRate: Math.min(1, ackPct / 100),
  };

  function advance(ticks: number) {
    setState((current) => {
      let next = current;
      for (let i = 0; i < ticks; i++) next = tickQueue(next, config, rng.current);
      return next;
    });
    setSaved(null);
  }

  function reset() {
    rng.current = mulberry32(1337);
    setState(createQueueState());
    setSaved(null);
  }

  async function saveRun() {
    setSaving(true);
    const ok = await recordLabAttempt({
      simulationId,
      score: null,
      passed: null,
      summary: `Queue lab: ${state.processed} processed, ${state.dlq} dead-lettered, backlog ${queueBacklog(state)}, duplicates ${state.duplicates}, deduplicated ${state.deduplicated}`,
      result: { config, tick: state.tick, processed: state.processed, dlq: state.dlq, duplicates: state.duplicates, deduplicated: state.deduplicated, backlog: queueBacklog(state) },
    });
    setSaved(ok);
    setSaving(false);
  }

  const backlog = queueBacklog(state);
  const stable = producers <= capacity;
  const history = state.history;
  const maxBacklog = Math.max(10, ...history.map((h) => h.backlog));
  const chart = useMemo(() => {
    if (history.length === 0) return "";
    return history.map((point, index) => {
      const x = history.length === 1 ? 300 : (index / (history.length - 1)) * 600;
      const y = 88 - (point.backlog / maxBacklog) * 78;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(" ");
  }, [history, maxBacklog]);

  return (
    <div className="stack stack-4">
      {!embedded ? (
        <div>
          <span className="eyebrow">Queue simulator</span>
          <h2 style={{ marginTop: 8 }}>{preset?.scenario ?? "Producers, consumers, retries, and dead letters"}</h2>
          <p className="muted small" style={{ marginTop: 6 }}>Each tick produces messages, delivers up to the consumer capacity, fails a fraction of attempts, and schedules retries. Lost acknowledgements create redeliveries.</p>
        </div>
      ) : (
        <div className="callout"><CircleAlert size={17} aria-hidden="true" /><div><b>Queue lab:</b> first run a stable system. Then take consumers offline for 8 ticks and bring them back. Try turning off the idempotent consumer and watch duplicates.</div></div>
      )}

      <div className="lab-shell">
        <div className="lab-controls">
          <div className="card stack stack-3">
            <h3 style={{ fontSize: "0.94rem" }}>Traffic & consumer</h3>
            <label className="field">
              <span className="field-label row row-between"><span>Produced per tick</span><span className="mono tiny muted">{producers}</span></span>
              <input type="range" min={0} max={30} value={producers} onChange={(event) => setProducers(Number(event.target.value))} style={{ width: "100%", accentColor: "var(--accent)" }} />
            </label>
            <label className="field">
              <span className="field-label row row-between"><span>Consumer capacity per tick</span><span className="mono tiny muted">{capacity}</span></span>
              <input type="range" min={0} max={30} value={capacity} onChange={(event) => setCapacity(Number(event.target.value))} style={{ width: "100%", accentColor: "var(--accent)" }} />
            </label>
            <div className="stack stack-2">
              <label className="row row-between" style={{ fontSize: "0.84rem" }}><span><b>Consumers offline</b></span><input type="checkbox" checked={down} onChange={(event) => setDown(event.target.checked)} style={{ width: 18, height: 18, accentColor: "var(--teal)" }} /></label>
              <label className="row row-between" style={{ fontSize: "0.84rem" }}><span><b>Idempotent consumer</b><span className="muted small"> · dedupe redeliveries</span></span><input type="checkbox" checked={idempotent} onChange={(event) => setIdempotent(event.target.checked)} style={{ width: 18, height: 18, accentColor: "var(--teal)" }} /></label>
            </div>
          </div>
          <div className="card stack stack-3">
            <h3 style={{ fontSize: "0.94rem" }}>Failure & retry policy</h3>
            <label className="field">
              <span className="field-label row row-between"><span>Attempt failure rate</span><span className="mono tiny muted">{failurePct}%</span></span>
              <input type="range" min={0} max={60} value={failurePct} onChange={(event) => setFailurePct(Number(event.target.value))} style={{ width: "100%", accentColor: "var(--accent)" }} />
            </label>
            <label className="field">
              <span className="field-label row row-between"><span>Lost acknowledgement rate</span><span className="mono tiny muted">{ackPct}%</span></span>
              <input type="range" min={0} max={40} value={ackPct} onChange={(event) => setAckPct(Number(event.target.value))} style={{ width: "100%", accentColor: "var(--accent)" }} />
              <span className="field-hint">The work succeeds, but the broker does not hear the ack and redelivers.</span>
            </label>
            <div className="grid grid-2" style={{ gap: 9 }}>
              <label className="field"><span className="field-label" style={{ fontSize: "0.78rem" }}>Max attempts</span><input className="input input-sm" type="number" min={1} max={10} value={maxAttempts} onChange={(event) => setMaxAttempts(Math.max(1, Math.min(10, Number(event.target.value) || 1)))} /></label>
              <label className="field"><span className="field-label" style={{ fontSize: "0.78rem" }}>Retry delay (ticks)</span><input className="input input-sm" type="number" min={0} max={12} value={retryDelay} onChange={(event) => setRetryDelay(Math.max(0, Math.min(12, Number(event.target.value) || 0)))} /></label>
            </div>
          </div>
        </div>

        <div className="lab-stage">
          <div className="lab-grid-2">
            <div className={`lab-stat ${backlog > 60 ? "bad" : backlog > 20 ? "warn" : "good"}`}><div className="v">{backlog}</div><div className="l">Backlog (ready + waiting retry)</div></div>
            <div className="lab-stat"><div className="v">{state.processed}</div><div className="l">Processed successfully</div></div>
            <div className="lab-stat"><div className="v">{state.dlq}</div><div className="l">Dead-lettered</div></div>
            <div className={`lab-stat ${state.duplicates > 0 ? "bad" : ""}`}><div className="v">{state.duplicates} / {state.deduplicated}</div><div className="l">Duplicate side effects / deduplicated</div></div>
          </div>

          <div className="card">
            <div className="row row-between row-wrap" style={{ marginBottom: 8 }}>
              <h3 style={{ fontSize: "0.96rem" }}>Backlog over time</h3>
              <div className="row row-wrap">
                <span className={`pill ${down ? "pill-warn" : "pill-good"}`}>{down ? "consumers offline" : "consumers online"}</span>
                <span className={`pill ${stable ? "pill-good" : "pill-bad"}`}>{stable ? "arrival ≤ capacity" : "arrival > capacity — backlog grows"}</span>
                <span className="pill pill-outline">tick {state.tick}</span>
              </div>
            </div>
            <svg className="chart-svg" viewBox="0 0 600 96" role="img" aria-label={history.length ? `Backlog chart across ${history.length} ticks, currently ${backlog} messages` : "No simulation history yet"}>
              <line x1="0" y1="88" x2="600" y2="88" stroke="var(--line)" strokeWidth="1" />
              <line x1="0" y1="49" x2="600" y2="49" stroke="var(--line)" strokeWidth="1" strokeDasharray="3 5" />
              <line x1="0" y1="10" x2="600" y2="10" stroke="var(--line)" strokeWidth="1" strokeDasharray="3 5" />
              {history.length ? <polyline points={`0,88 ${chart} 600,88`} fill="rgba(227,91,43,0.10)" stroke="none" /> : null}
              {history.length ? <polyline points={chart} fill="none" stroke="var(--accent)" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" /> : null}
              <text x="4" y="20" fontSize="9" fill="var(--muted)" fontFamily="var(--font-mono)">{maxBacklog}</text>
              <text x="4" y="84" fontSize="9" fill="var(--muted)" fontFamily="var(--font-mono)">0</text>
            </svg>
            <div className="row row-wrap" style={{ marginTop: 12 }}>
              <button className="btn btn-primary" type="button" onClick={() => advance(1)}><SkipForward size={15} aria-hidden="true" /> Step 1 tick</button>
              <button className="btn btn-outline" type="button" onClick={() => advance(10)}><Play size={15} aria-hidden="true" /> Run 10 ticks</button>
              <button className="btn btn-outline" type="button" onClick={() => advance(25)}><Play size={15} aria-hidden="true" /> Run 25 ticks</button>
              <button className="btn btn-ghost" type="button" onClick={reset}><RotateCcw size={15} aria-hidden="true" /> Reset</button>
              <button className="btn btn-outline btn-sm" type="button" onClick={saveRun} disabled={saving || state.tick === 0}><Save size={14} aria-hidden="true" /> {saving ? "Saving…" : "Record run"}</button>
              {saved === true ? <span className="pill pill-good">Saved</span> : saved === false ? <span className="pill pill-bad">Not saved</span> : null}
            </div>
          </div>

          <div className="grid grid-2" style={{ alignItems: "start" }}>
            <div className="card">
              <h3 style={{ fontSize: "0.96rem", marginBottom: 10 }}>Dead-letter queue <span className="mono tiny muted">({state.dlqMessages.length} shown)</span></h3>
              {state.dlqMessages.length === 0 ? <p className="small muted">No message has exhausted its retries yet. Raise the failure rate or take consumers offline.</p> : (
                <div className="chips">
                  {state.dlqMessages.map((msg) => <span key={msg.id} className="cache-entry stale">{msg.id} · {msg.attempts} attempts</span>)}
                </div>
              )}
              <p className="field-hint" style={{ marginTop: 10 }}>A message reaches the DLQ after <b>{maxAttempts}</b> failed attempt{maxAttempts === 1 ? "" : "s"}. Retries wait <b>{retryDelay}</b> tick{retryDelay === 1 ? "" : "s"} in this simplified model — real systems add exponential backoff and jitter.</p>
            </div>
            <div className="card">
              <h3 style={{ fontSize: "0.96rem", marginBottom: 10 }}>Event log</h3>
              {state.log.length === 0 ? <p className="small muted">Advance the simulation to see delivery, retries, redeliveries, and dead letters.</p> : (
                <div className="lab-log" style={{ maxHeight: 210 }}>
                  {state.log.slice(0, 14).map((entry, index) => (
                    <div key={`${entry.tick}-${index}-${entry.text}`} className={`lab-log-item ${entry.tone}`}><span className="tick">t{String(entry.tick).padStart(2, "0")}</span><span>{entry.text}</span></div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="callout">
            <Pause size={17} aria-hidden="true" />
            <div><b>Assumptions:</b> one queue, single logical consumer pool, uniform message cost, failures are independent random draws (seeded for repeatability), no message expiry, and a redelivery always happens one tick after a lost acknowledgement. Real brokers (RabbitMQ, Kafka, SQS) differ in ordering, retention, visibility timeouts, and delivery guarantees — so verify the actual semantics of the broker you choose.</div>
          </div>
        </div>
      </div>
    </div>
  );
}
