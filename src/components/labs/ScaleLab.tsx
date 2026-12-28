"use client";

import { useMemo, useState } from "react";
import { Check, Gauge, Plus, RotateCcw, Server } from "lucide-react";
import { simulateScale, type ScaleInputs } from "@/lib/simulators";
import { formatExact } from "@/lib/pricing";
import { recordLabAttempt } from "@/lib/client";

const DEFAULTS: ScaleInputs = { rps: 1200, servers: 3, serverCapacityRps: 500, cacheHitRate: 0.6, dbCapacityRps: 260, baseLatencyMs: 45 };
type Preset = Partial<ScaleInputs> & { scenario?: string };

export default function ScaleLab({ preset, simulationId, embedded = false }: { preset?: Preset; simulationId: string; embedded?: boolean }) {
  const initial = { ...DEFAULTS, ...(preset ?? {}) };
  const [inputs, setInputs] = useState<ScaleInputs>(initial);
  const [saved, setSaved] = useState<boolean | null>(null);
  const [saving, setSaving] = useState(false);
  const result = useMemo(() => simulateScale(inputs), [inputs]);

  function set<K extends keyof ScaleInputs>(key: K, value: number) {
    setInputs((current) => ({ ...current, [key]: Math.max(0, value) }));
    setSaved(null);
  }

  async function save() {
    setSaving(true);
    const ok = await recordLabAttempt({
      simulationId,
      score: result.status === "healthy" ? 100 : result.status === "watch" ? 60 : 20,
      passed: result.status !== "critical",
      summary: `Scale lab: ${formatExact(inputs.rps)} RPS, ${inputs.servers} servers, bottleneck ${result.bottleneck}, p95 ${result.p95LatencyMs} ms, errors ${(result.errorRate * 100).toFixed(1)}%`,
      result: { inputs, result },
    });
    setSaved(ok);
    setSaving(false);
  }

  const statusPill = result.status === "healthy" ? "pill-good" : result.status === "watch" ? "pill-warn" : "pill-bad";

  return (
    <div className="stack stack-4">
      {!embedded ? (
        <div>
          <span className="eyebrow">Scalability simulator</span>
          <h2 style={{ marginTop: 8 }}>{preset?.scenario ?? "Find the bottleneck before you add servers"}</h2>
          <p className="muted small" style={{ marginTop: 6 }}>A queueing-inspired teaching model: response time rises non-linearly as utilization approaches saturation, and errors begin once a tier runs out of capacity.</p>
        </div>
      ) : (
        <div className="callout"><Gauge size={17} aria-hidden="true" /><div><b>Scale lab:</b> add servers until the application tier has headroom. Notice whether latency actually improves — or whether the database is now the constraint.</div></div>
      )}

      <div className="lab-shell">
        <div className="lab-controls">
          <div className="card stack stack-3">
            <h3 style={{ fontSize: "0.94rem" }}>Traffic & tiers</h3>
            <label className="field">
              <span className="field-label row row-between"><span>Incoming traffic</span><span className="mono tiny muted">{formatExact(inputs.rps)} RPS</span></span>
              <input type="range" min={0} max={4000} step={50} value={inputs.rps} onChange={(event) => set("rps", Number(event.target.value))} style={{ width: "100%", accentColor: "var(--accent)" }} />
            </label>
            <label className="field">
              <span className="field-label row row-between"><span>Application servers</span><span className="mono tiny muted">{inputs.servers}</span></span>
              <input type="range" min={1} max={12} value={inputs.servers} onChange={(event) => set("servers", Number(event.target.value))} style={{ width: "100%", accentColor: "var(--accent)" }} />
            </label>
            <label className="field">
              <span className="field-label row row-between"><span>Capacity per server</span><span className="mono tiny muted">{formatExact(inputs.serverCapacityRps)} RPS</span></span>
              <input type="range" min={100} max={1000} step={25} value={inputs.serverCapacityRps} onChange={(event) => set("serverCapacityRps", Number(event.target.value))} style={{ width: "100%", accentColor: "var(--accent)" }} />
            </label>
            <label className="field">
              <span className="field-label row row-between"><span>Cache hit ratio</span><span className="mono tiny muted">{Math.round(inputs.cacheHitRate * 100)}%</span></span>
              <input type="range" min={0} max={98} value={Math.round(inputs.cacheHitRate * 100)} onChange={(event) => set("cacheHitRate", Number(event.target.value) / 100)} style={{ width: "100%", accentColor: "var(--accent)" }} />
              <span className="field-hint">Share of accepted requests that never reach the database.</span>
            </label>
            <label className="field">
              <span className="field-label row row-between"><span>Database capacity</span><span className="mono tiny muted">{formatExact(inputs.dbCapacityRps)} RPS</span></span>
              <input type="range" min={50} max={1500} step={10} value={inputs.dbCapacityRps} onChange={(event) => set("dbCapacityRps", Number(event.target.value))} style={{ width: "100%", accentColor: "var(--accent)" }} />
            </label>
          </div>
          <div className="card stack stack-2">
            <button className="btn btn-outline btn-sm" type="button" onClick={() => set("servers", result.suggestedServers)}><Plus size={14} aria-hidden="true" /> Apply suggested servers ({result.suggestedServers})</button>
            <button className="btn btn-ghost btn-sm" type="button" onClick={() => { setInputs(initial); setSaved(null); }}><RotateCcw size={14} aria-hidden="true" /> Reset</button>
            <button className="btn btn-outline btn-sm" type="button" onClick={save} disabled={saving}><Check size={14} aria-hidden="true" /> {saving ? "Recording…" : "Record this scenario"}</button>
            {saved === true ? <span className="pill pill-good">Saved to lab history</span> : saved === false ? <span className="pill pill-bad">Could not save</span> : null}
          </div>
        </div>

        <div className="lab-stage">
          <div className="lab-grid-3">
            <div className={`lab-stat ${result.status === "healthy" ? "good" : result.status === "watch" ? "warn" : "bad"}`}><div className="v">{result.p95LatencyMs} ms</div><div className="l">Estimated p95 latency</div></div>
            <div className={`lab-stat ${result.errorRate > 0 ? "bad" : "good"}`}><div className="v">{(result.errorRate * 100).toFixed(1)}%</div><div className="l">Error rate · {formatExact(result.errorsPerSecond)} RPS</div></div>
            <div className={`lab-stat ${statusPill === "pill-good" ? "good" : statusPill === "pill-warn" ? "warn" : "bad"}`}><div className="v" style={{ fontSize: "1.05rem", textTransform: "capitalize" }}>{result.bottleneck === "none" ? "headroom" : result.bottleneck}</div><div className="l">Primary bottleneck · {result.status}</div></div>
          </div>

          <div className="card stack stack-4">
            <h3 style={{ fontSize: "0.98rem" }}>Tier utilization</h3>
            <div className="stack stack-3">
              <div>
                <div className="row row-between small" style={{ marginBottom: 5 }}><span><b>Application tier</b> <span className="muted">({formatExact(result.appCapacityRps)} RPS capacity)</span></span><span className="mono">{Math.round(result.appUtilization * 100)}%</span></div>
                <div className="progress thick"><span className={result.appUtilization >= 1 ? "bad" : result.appUtilization >= 0.7 ? "warn" : "good"} style={{ width: `${Math.min(100, result.appUtilization * 100)}%` }} /></div>
                <div className="tiny muted" style={{ marginTop: 4 }}>{formatExact(result.perServerRps)} RPS per server on average.</div>
              </div>
              <div>
                <div className="row row-between small" style={{ marginBottom: 5 }}><span><b>Database tier</b> <span className="muted">({formatExact(result.dbRps)} RPS after cache; {formatExact(inputs.dbCapacityRps)} RPS capacity)</span></span><span className="mono">{Math.round(result.dbUtilization * 100)}%</span></div>
                <div className="progress thick"><span className={result.dbUtilization >= 1 ? "bad" : result.dbUtilization >= 0.7 ? "warn" : "good"} style={{ width: `${Math.min(100, result.dbUtilization * 100)}%` }} /></div>
                <div className="tiny muted" style={{ marginTop: 4 }}>Cache absorbs {formatExact(result.cacheAbsorbedRps)} RPS in this model.</div>
              </div>
            </div>
          </div>

          <div className="card">
            <h3 style={{ fontSize: "0.98rem", marginBottom: 10 }}>What this model says</h3>
            <ul className="list-check">
              {result.diagnosis.map((line) => <li key={line}><Server size={15} aria-hidden="true" /> <span>{line}</span></li>)}
            </ul>
            <p className="field-hint" style={{ marginTop: 12 }}>Adding application servers helps only while the application tier is the bottleneck. Once the database is saturated, more app servers simply send more concurrent queries to an already-overloaded tier. Raise cache hits, add read capacity, batch, or reduce query work instead.</p>
          </div>

          <div className="callout">
            <Gauge size={17} aria-hidden="true" />
            <div><b>Assumptions:</b> homogeneous stateless app servers, uniform request cost, one shared database, no autoscaling delay, no replication lag, and a stylised queueing approximation for p95. It is directional, not a performance guarantee. Real systems also have cold caches, slow queries, lock contention, and downstream dependencies.</div>
          </div>
        </div>
      </div>
    </div>
  );
}
