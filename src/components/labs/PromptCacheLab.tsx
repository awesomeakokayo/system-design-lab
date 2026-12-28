"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, CircleAlert, Layers, Save } from "lucide-react";
import { cacheBreakEvenReuses, estimateUsageCost, formatCurrency, formatExact, type PricingRow } from "@/lib/pricing";
import { recordLabAttempt } from "@/lib/client";

function price(value: number | string | null | undefined): number {
  const n = Number(value ?? 0);
  return Number.isFinite(n) ? n : 0;
}

export default function PromptCacheLab({ simulationId, embedded = false }: { simulationId: string; embedded?: boolean }) {
  const [rows, setRows] = useState<PricingRow[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [selectedId, setSelectedId] = useState("");
  const [prefix, setPrefix] = useState(4_000);
  const [variable, setVariable] = useState(350);
  const [output, setOutput] = useState(250);
  const [requests, setRequests] = useState(20);
  const [saved, setSaved] = useState<boolean | null>(null);

  useEffect(() => {
    let live = true;
    fetch("/api/pricing")
      .then((response) => response.json() as Promise<{ rows?: PricingRow[] }>)
      .then((data) => {
        if (!live) return;
        const list = data.rows ?? [];
        setRows(list);
        if (list[0]) setSelectedId(list[0].id);
        setLoaded(true);
      })
      .catch(() => setLoaded(true));
    return () => { live = false; };
  }, []);

  const row = rows.find((r) => r.id === selectedId) ?? rows[0] ?? null;
  const n = Math.max(1, Math.floor(requests));
  const prefixTokens = Math.max(0, Math.floor(prefix));
  const variableTokens = Math.max(0, Math.floor(variable));
  const outputTokens = Math.max(0, Math.floor(output));

  const calc = useMemo(() => {
    if (!row) return null;
    const inputPrice = price(row.input_per_million);
    const cachedPrice = row.cached_input_per_million === null ? inputPrice : price(row.cached_input_per_million);
    const writePrice = row.cache_write_per_million === null ? inputPrice : price(row.cache_write_per_million);
    const totalInput = prefixTokens + variableTokens;
    const uncachedOne = estimateUsageCost({ users: 1, requestsPerUserPerDay: 1, inputTokens: totalInput, outputTokens, cachedInputPercent: 0, cacheWritePercent: 0, daysPerMonth: 1, pricing: row });
    const firstCached = estimateUsageCost({ users: 1, requestsPerUserPerDay: 1, inputTokens: totalInput, outputTokens, cachedInputPercent: 0, cacheWritePercent: totalInput > 0 ? (prefixTokens / totalInput) * 100 : 0, daysPerMonth: 1, pricing: row });
    const subsequent = estimateUsageCost({ users: 1, requestsPerUserPerDay: 1, inputTokens: totalInput, outputTokens, cachedInputPercent: totalInput > 0 ? (prefixTokens / totalInput) * 100 : 0, cacheWritePercent: 0, daysPerMonth: 1, pricing: row });
    const uncachedTotal = uncachedOne.costPerRequest * n;
    const cachedTotal = firstCached.costPerRequest + subsequent.costPerRequest * (n - 1);
    const cachedPrefix = prefixTokens * Math.max(0, n - 1); // prefix is cached after the first request; variable text never is
    const eligibleInput = n * totalInput;
    const hitRatio = eligibleInput > 0 ? (cachedPrefix / eligibleInput) * 100 : 0;
    const breakEven = cacheBreakEvenReuses(inputPrice, writePrice, cachedPrice);
    return {
      uncachedOne: uncachedOne.costPerRequest,
      firstCached: firstCached.costPerRequest,
      subsequent: subsequent.costPerRequest,
      uncachedTotal,
      cachedTotal,
      savings: uncachedTotal - cachedTotal,
      savingsPct: uncachedTotal > 0 ? ((uncachedTotal - cachedTotal) / uncachedTotal) * 100 : 0,
      hitRatio,
      breakEven,
      inputPrice,
      cachedPrice,
      writePrice,
    };
  }, [row, n, prefixTokens, variableTokens, outputTokens]);

  async function save() {
    if (!row || !calc) return;
    const ok = await recordLabAttempt({
      simulationId,
      score: null,
      passed: null,
      summary: `Prompt cache lab (${row.provider} ${row.model_id}): ${n} requests, ${formatCurrency(calc.uncachedTotal, row.currency, 4)} uncached vs ${formatCurrency(calc.cachedTotal, row.currency, 4)} cached, hit ratio ${calc.hitRatio.toFixed(1)}%`,
      result: { prefixTokens, variableTokens, outputTokens, requests: n, uncachedTotal: calc.uncachedTotal, cachedTotal: calc.cachedTotal, hitRatio: calc.hitRatio, breakEven: calc.breakEven, model: row.model_id },
    });
    setSaved(ok);
  }

  if (!loaded) return <div className="empty"><p>Loading pricing rows…</p></div>;
  if (!row || !calc) return <div className="empty"><div className="empty-icon"><Layers size={20} aria-hidden="true" /></div><h3>No pricing rows available</h3><p>Add a model pricing row, including a cached-input and cache-write price, to model prompt caching.</p><Link href="/resources#pricing" className="btn btn-primary btn-sm">Open pricing reference <ArrowRight size={14} aria-hidden="true" /></Link></div>;

  const maxCost = Math.max(calc.uncachedTotal, calc.cachedTotal, 0.000001);
  const writeMissing = row.cache_write_per_million === null;
  const cachedMissing = row.cached_input_per_million === null;

  return (
    <div className="stack stack-4">
      {!embedded ? (
        <div>
          <span className="eyebrow">Prompt caching lab</span>
          <h2 style={{ marginTop: 8 }}>Reuse a stable prefix — if the cache actually hits.</h2>
          <p className="muted small" style={{ marginTop: 6 }}>Compare the same workload without prompt caching versus with a cached prefix across requests within one cache window. Prices come from the selected pricing row.</p>
        </div>
      ) : (
        <div className="callout"><Layers size={17} aria-hidden="true" /><div><b>Prompt caching lab:</b> move the “requests in cache window” slider. Find the reuse count where caching breaks even, then test what happens when the prefix changes between requests.</div></div>
      )}

      <div className="lab-shell">
        <div className="lab-controls">
          <div className="card stack stack-3">
            <h3 style={{ fontSize: "0.94rem" }}>Prompt shape & reuse</h3>
            <label className="field">
              <span className="field-label">Pricing row</span>
              <select className="select input-sm" value={row.id} onChange={(event) => { setSelectedId(event.target.value); setSaved(null); }}>{rows.map((r) => <option key={r.id} value={r.id}>{r.provider} · {r.display_name}</option>)}</select>
            </label>
            <label className="field"><span className="field-label">Static prefix tokens (system + tools + docs)</span><input className="input input-sm" type="number" min={0} step={100} value={prefix} onChange={(event) => { setPrefix(Math.max(0, Number(event.target.value) || 0)); setSaved(null); }} /></label>
            <label className="field"><span className="field-label">Variable tokens per request (user message, recent turns)</span><input className="input input-sm" type="number" min={0} step={50} value={variable} onChange={(event) => { setVariable(Math.max(0, Number(event.target.value) || 0)); setSaved(null); }} /></label>
            <label className="field"><span className="field-label">Output tokens per request</span><input className="input input-sm" type="number" min={0} step={50} value={output} onChange={(event) => { setOutput(Math.max(0, Number(event.target.value) || 0)); setSaved(null); }} /></label>
            <label className="field">
              <span className="field-label row row-between"><span>Requests inside one cache window</span><span className="mono tiny muted">{n}</span></span>
              <input type="range" min={1} max={200} value={n} onChange={(event) => { setRequests(Number(event.target.value)); setSaved(null); }} style={{ width: "100%", accentColor: "var(--accent)" }} />
              <span className="field-hint">Assumes the prefix is identical and stays eligible for the provider&apos;s cache lifetime. The first request writes the cache; later ones may read it.</span>
            </label>
          </div>
          <div className="card stack stack-2">
            <span className="mono tiny muted" style={{ textTransform: "uppercase", letterSpacing: "0.07em" }}>Pricing used (per 1M tokens)</span>
            <div className="kv"><span className="k">Input</span><span className="v">{formatCurrency(calc.inputPrice, row.currency, 2)}</span></div>
            <div className="kv"><span className="k">Cached input</span><span className="v">{cachedMissing ? "not listed → input rate" : formatCurrency(calc.cachedPrice, row.currency, 2)}</span></div>
            <div className="kv"><span className="k">Cache write</span><span className="v">{writeMissing ? "not listed → input rate" : formatCurrency(calc.writePrice, row.currency, 2)}</span></div>
            <a href={row.source_url ?? "#"} target="_blank" rel="noreferrer" className="small">Pricing source ↗</a>
          </div>
        </div>

        <div className="lab-stage">
          <div className="lab-grid-3">
            <div className="lab-stat"><div className="v">{formatCurrency(calc.uncachedOne, row.currency, 4)}</div><div className="l">Uncached · per request</div></div>
            <div className="lab-stat good"><div className="v">{formatCurrency(calc.firstCached, row.currency, 4)}</div><div className="l">Cache write request</div></div>
            <div className="lab-stat good"><div className="v">{formatCurrency(calc.subsequent, row.currency, 4)}</div><div className="l">Cache hit request</div></div>
          </div>

          <div className="card stack stack-3">
            <div className="row row-between row-wrap"><h3 style={{ fontSize: "0.98rem" }}>{n} requests: no caching vs prompt caching</h3><span className={`pill ${calc.savings > 0 ? "pill-good" : calc.savings < 0 ? "pill-bad" : "pill-outline"}`}>{calc.savings > 0 ? `${calc.savingsPct.toFixed(1)}% cheaper` : calc.savings < 0 ? "Caching costs more here" : "Break-even"}</span></div>
            <div className="stack stack-3">
              <div>
                <div className="row row-between small" style={{ marginBottom: 4 }}><span>No prompt cache</span><b className="mono">{formatCurrency(calc.uncachedTotal, row.currency, 4)}</b></div>
                <div className="bar-track" style={{ height: 16 }}><div className="bar-fill accent" style={{ width: `${(calc.uncachedTotal / maxCost) * 100}%` }} /></div>
              </div>
              <div>
                <div className="row row-between small" style={{ marginBottom: 4 }}><span>With prompt caching</span><b className="mono">{formatCurrency(calc.cachedTotal, row.currency, 4)}</b></div>
                <div className="bar-track" style={{ height: 16 }}><div className="bar-fill" style={{ width: `${(calc.cachedTotal / maxCost) * 100}%` }} /></div>
              </div>
            </div>
            <div className="grid grid-2" style={{ gap: 10 }}>
              <div className="lab-stat"><div className="v">{calc.hitRatio.toFixed(1)}%</div><div className="l">Token-weighted cache hit ratio</div></div>
              <div className="lab-stat"><div className="v">{calc.breakEven === null ? "never" : calc.breakEven === 0 ? "0 writes" : `${calc.breakEven} reuse${calc.breakEven === 1 ? "" : "s"}`}</div><div className="l">Break-even after the write</div></div>
            </div>
            <p className="small muted">Token-weighted hit ratio = cached prefix tokens served from cache ÷ all input tokens across the {n} requests. It is not simply “requests − 1 divided by requests”, because the variable part of each request is never cached.</p>
          </div>

          <div className={`callout ${calc.savings > 0 ? "good" : calc.savings < 0 ? "warn" : ""}`}>
            <CircleAlert size={17} aria-hidden="true" />
            <div>
              <b>Reading the result:</b>{" "}
              {calc.savings > 0
                ? `At ${n} reuse${n === 1 ? "" : "s"} inside the cache window, caching saves ${formatCurrency(calc.savings, row.currency, 4)} (${calc.savingsPct.toFixed(1)}%).`
                : calc.savings < 0
                  ? `At ${n} request${n === 1 ? "" : "s"}, the cache-write premium is larger than the read savings, so caching loses ${formatCurrency(Math.abs(calc.savings), row.currency, 4)}. Reuse must exceed the break-even point.`
                  : "The write premium exactly cancels the read savings at this reuse count."}{" "}
              Caching can also reduce time to first token when the provider reports a cache hit, but output generation still takes time and real latency depends on provider implementation. Eligibility, minimum cacheable prefix, TTL/refresh, and pricing differ by provider — verify the rules for the exact model you use.
            </div>
          </div>

          <div className="card card-soft">
            <h3 style={{ fontSize: "0.94rem", marginBottom: 8 }}>What breaks the saving?</h3>
            <ul className="list-check">
              <li><CircleAlert size={15} aria-hidden="true" /><span><b>A changing prefix.</b> Put static content first and variable content last. A timestamp, per-user name, or reordered tool list near the top changes the prefix and causes a cache write or a miss instead of a hit.</span></li>
              <li><CircleAlert size={15} aria-hidden="true" /><span><b>Low reuse.</b> If requests are spread beyond the cache lifetime or the prefix changes each time, you pay the write premium without enough reads.</span></li>
              <li><CircleAlert size={15} aria-hidden="true" /><span><b>Cross-tenant leakage.</b> Never arrange for one tenant&apos;s private prefix to be reused by another tenant&apos;s request. Keep tenant-specific data out of shared cached prefixes.</span></li>
            </ul>
            <p className="tiny muted" style={{ marginTop: 10 }}>Assumptions: one cache write on request 1, hits for every later request inside the window, no cache storage fees beyond the listed write price, and identical prefix length. If the provider does not list a cache-write price, this model charges writes at the standard input rate and flags it above.</p>
          </div>

          <div className="row row-wrap">
            <button className="btn btn-outline btn-sm" type="button" onClick={save}><Save size={14} aria-hidden="true" /> Record experiment</button>
            {saved === true ? <span className="pill pill-good">Saved</span> : saved === false ? <span className="pill pill-bad">Not saved</span> : null}
          </div>
        </div>
      </div>
    </div>
  );
}
