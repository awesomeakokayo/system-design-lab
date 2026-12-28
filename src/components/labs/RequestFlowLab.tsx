"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Globe, Image as ImageIcon, Play, RotateCcw, Server, Wifi } from "lucide-react";
import { mulberry32 } from "@/lib/simulators";
import { recordLabAttempt } from "@/lib/client";

type RequestType = "api" | "image";
type Hop = { label: string; detail: string; ms: number; tone: "neutral" | "good" | "warn" | "accent" };

export default function RequestFlowLab({ simulationId, embedded = false }: { simulationId: string; embedded?: boolean }) {
  const [cdnEnabled, setCdnEnabled] = useState(true);
  const [repeatVisitor, setRepeatVisitor] = useState(false);
  const [originUp, setOriginUp] = useState(true);
  const [hitRatio, setHitRatio] = useState(80);
  const [cacheEnabled, setCacheEnabled] = useState(true);
  const [path, setPath] = useState<Hop[] | null>(null);
  const [revealed, setRevealed] = useState(0);
  const [history, setHistory] = useState<{ id: number; type: RequestType; total: number; outcome: string; note: string }[]>([]);
  const rng = useRef(mulberry32(2026));
  const requestCount = useRef(0);

  useEffect(() => {
    if (!path) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setRevealed(path.length);
      return;
    }
    setRevealed(0);
    const timer = window.setInterval(() => {
      setRevealed((value) => {
        if (value >= path.length) {
          window.clearInterval(timer);
          return value;
        }
        return value + 1;
      });
    }, 220);
    return () => window.clearInterval(timer);
  }, [path]);

  function buildPath(type: RequestType): { hops: Hop[]; outcome: string; note: string } {
    const hops: Hop[] = [];
    if (!repeatVisitor) {
      hops.push({ label: "DNS lookup", detail: "api.shop.example → 203.0.113.10", ms: 28, tone: "neutral" });
      hops.push({ label: "TCP + TLS handshake", detail: "New secure connection established", ms: 44, tone: "neutral" });
    } else {
      hops.push({ label: "Connection reused", detail: "DNS cached; TLS session resumed", ms: 4, tone: "good" });
    }

    if (cdnEnabled) {
      hops.push({ label: "CDN edge", detail: "Nearest point of presence receives the request", ms: 8, tone: "neutral" });
      if (type === "image") {
        hops.push({ label: "Edge cache hit", detail: "Optimised image returned; origin never contacted", ms: 14, tone: "good" });
        return { hops, outcome: "200 · served from edge", note: "static image" };
      }
      hops.push({ label: "Dynamic pass-through", detail: "API responses are not cached at the edge by default", ms: 16, tone: "warn" });
    } else if (type === "image") {
      hops.push({ label: "No CDN", detail: "Every image request travels to the origin region", ms: 0, tone: "warn" });
    }

    if (!originUp) {
      hops.push({ label: "Load balancer", detail: "No healthy origin is registered in the target group", ms: 5, tone: "warn" });
      hops.push({ label: "503 Service Unavailable", detail: "The edge fails fast instead of waiting for a dead origin", ms: 1, tone: "warn" });
      return { hops, outcome: "503 · origin unavailable", note: type };
    }

    hops.push({ label: "Load balancer", detail: "TLS terminates; request routed to a healthy app server", ms: 6, tone: "neutral" });
    hops.push({ label: "Application server", detail: "Authenticates request and runs handler", ms: 26, tone: "neutral" });

    if (type === "image") {
      hops.push({ label: "Object storage", detail: "Original image read from the bucket", ms: 18, tone: "neutral" });
      return { hops, outcome: "200 · origin object storage", note: "no CDN: slower, more egress" };
    }

    let cacheHit = false;
    if (cacheEnabled) {
      cacheHit = rng.current() * 100 < hitRatio;
      hops.push({
        label: "Application cache",
        detail: cacheHit ? "Key found and fresh; skip the database" : "Miss or expired entry → query the database",
        ms: cacheHit ? 4 : 7,
        tone: cacheHit ? "good" : "warn",
      });
    }
    if (!cacheHit) {
      hops.push({ label: "Read replica", detail: "Indexed read; replica may lag the primary slightly", ms: 24, tone: "neutral" });
    }
    hops.push({ label: "Response", detail: cacheHit ? "Serialised cached value returned through the origin" : "Rows serialised and returned through the origin", ms: 5, tone: "good" });
    return { hops, outcome: "200 · origin API", note: cacheHit ? "app cache hit" : cacheEnabled ? "app cache miss" : "no app cache" };
  }

  async function send(type: RequestType) {
    const built = buildPath(type);
    setPath(built.hops);
    requestCount.current += 1;
    const total = built.hops.reduce((sum, hop) => sum + hop.ms, 0);
    setHistory((current) => [{ id: requestCount.current, type, total, outcome: built.outcome, note: built.note }, ...current].slice(0, 5));
    await recordLabAttempt({
      simulationId,
      score: null,
      passed: null,
      summary: `Request flow (${type}): ${built.outcome}, ${total} ms illustrative`,
      result: { type, cdnEnabled, repeatVisitor, originUp, cacheEnabled, hitRatio, hops: built.hops, totalMs: total },
    });
  }

  function reset() {
    setPath(null);
    setRevealed(0);
    setHistory([]);
    rng.current = mulberry32(2026);
    requestCount.current = 0;
  }

  const totalMs = path?.reduce((sum, hop) => sum + hop.ms, 0) ?? 0;

  return (
    <div className="stack stack-4">
      {!embedded ? (
        <div>
          <span className="eyebrow">Request flow simulator</span>
          <h2 style={{ marginTop: 8 }}>Follow a request from browser to backend — and back.</h2>
          <p className="muted small" style={{ marginTop: 6 }}>Latency values below are illustrative teaching values, not benchmarks. Toggle a component or send a different request type to change the path.</p>
        </div>
      ) : (
        <div className="callout"><Globe size={17} aria-hidden="true" /><div><b>Request path:</b> toggle infrastructure and send requests. Watch which hops disappear, which get added, and where the milliseconds go.</div></div>
      )}

      <div className="grid grid-2" style={{ alignItems: "start" }}>
        <div className="card card-soft stack stack-3">
          <h3 style={{ fontSize: "0.96rem" }}>Controls</h3>
          <div className="stack stack-2">
            <label className="row row-between" style={{ fontSize: "0.86rem" }}>
              <span><b>CDN enabled</b><span className="muted small"> · edge caching for static assets</span></span>
              <input type="checkbox" checked={cdnEnabled} onChange={(event) => setCdnEnabled(event.target.checked)} style={{ width: 18, height: 18, accentColor: "var(--teal)" }} />
            </label>
            <label className="row row-between" style={{ fontSize: "0.86rem" }}>
              <span><b>Application cache enabled</b><span className="muted small"> · in front of the read replica</span></span>
              <input type="checkbox" checked={cacheEnabled} onChange={(event) => setCacheEnabled(event.target.checked)} style={{ width: 18, height: 18, accentColor: "var(--teal)" }} />
            </label>
            <label className="row row-between" style={{ fontSize: "0.86rem" }}>
              <span><b>Repeat visitor</b><span className="muted small"> · DNS and TLS can be reused</span></span>
              <input type="checkbox" checked={repeatVisitor} onChange={(event) => setRepeatVisitor(event.target.checked)} style={{ width: 18, height: 18, accentColor: "var(--teal)" }} />
            </label>
            <label className="row row-between" style={{ fontSize: "0.86rem" }}>
              <span><b>Origin healthy</b><span className="muted small"> · turn off to simulate a regional outage</span></span>
              <input type="checkbox" checked={originUp} onChange={(event) => setOriginUp(event.target.checked)} style={{ width: 18, height: 18, accentColor: "var(--teal)" }} />
            </label>
          </div>
          <label className="field">
            <span className="field-label row row-between" style={{ fontWeight: 650 }}><span>App cache hit ratio</span><span className="mono tiny muted">{hitRatio}%</span></span>
            <input type="range" min={0} max={100} step={5} value={hitRatio} onChange={(event) => setHitRatio(Number(event.target.value))} style={{ accentColor: "var(--accent)", width: "100%" }} disabled={!cacheEnabled} />
          </label>
          <hr className="divider" />
          <div className="stack stack-2">
            <button className="btn btn-primary" type="button" onClick={() => send("api")}><Play size={15} aria-hidden="true" /> Send product API request</button>
            <button className="btn btn-outline" type="button" onClick={() => send("image")}><ImageIcon size={15} aria-hidden="true" /> Send product image request</button>
          </div>
          <button className="btn btn-ghost btn-sm" type="button" onClick={reset}><RotateCcw size={14} aria-hidden="true" /> Clear simulation</button>
        </div>

        <div className="stack stack-3">
          <div className="card blueprint-light" style={{ minHeight: 250 }}>
            {!path ? (
              <div className="empty" style={{ border: 0, background: "transparent" }}>
                <div className="empty-icon"><Wifi size={20} aria-hidden="true" /></div>
                <h3>No request in flight</h3>
                <p>Choose controls and send a request. Every hop is added to the path only when it is actually needed.</p>
              </div>
            ) : (
              <div className="stack stack-3">
                <div className="row row-between row-wrap">
                  <span className="pill pill-teal"><Wifi size={12} aria-hidden="true" /> Request path</span>
                  {revealed >= path.length ? <span className="pill pill-good">Complete · {totalMs} ms total</span> : <span className="pill pill-warn">In flight… {revealed}/{path.length}</span>}
                </div>
                <ol className="list-clean stack stack-2">
                  {path.map((hop, index) => {
                    const shown = index < revealed;
                    return (
                      <li key={`${hop.label}-${index}`} style={{ opacity: shown ? 1 : 0.18, transform: shown ? "translateX(0)" : "translateX(-5px)", transition: "opacity 180ms ease, transform 180ms ease" }}>
                        <div className={`lab-log-item ${hop.tone === "good" ? "ok" : hop.tone === "warn" ? "warn" : ""}`} style={{ alignItems: "center" }}>
                          <span className="tick">{String(index + 1).padStart(2, "0")}</span>
                          <div className="grow"><b>{hop.label}</b><div className="tiny muted">{hop.detail}</div></div>
                          <span className="mono" style={{ fontSize: "0.72rem", whiteSpace: "nowrap" }}>+{hop.ms} ms</span>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>
            )}
          </div>

          {history.length > 0 ? (
            <div className="card card-soft">
              <h3 style={{ fontSize: "0.9rem", marginBottom: 8 }}>This session</h3>
              <div className="stack stack-2">
                {history.map((entry) => (
                  <div key={entry.id} className="row row-between row-wrap" style={{ fontSize: "0.8rem" }}>
                    <span className="row" style={{ gap: 7 }}>
                      {entry.type === "image" ? <ImageIcon size={14} aria-hidden="true" /> : <Server size={14} aria-hidden="true" />}
                      <span className="mono">#{entry.id}</span> {entry.outcome}
                    </span>
                    <span className="row" style={{ gap: 7 }}><span className="pill pill-outline">{entry.note}</span><b className="tabular">{entry.total} ms</b></span>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </div>

      <div className="callout">
        <ArrowRight size={17} aria-hidden="true" />
        <div><b>What to notice:</b> a CDN removes round trips only for cacheable content it actually stores. A repeated visitor can skip DNS and full TLS setup. Disabling the origin makes the load balancer fail fast with 503 instead of hiding the outage. These are mechanisms; real latency depends on distance, connection reuse, cache state, and server work.</div>
      </div>
    </div>
  );
}
