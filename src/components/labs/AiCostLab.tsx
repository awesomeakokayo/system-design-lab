"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Calculator, Check, CircleAlert, Save } from "lucide-react";
import { estimateUsageCost, formatCompact, formatCurrency, formatExact, sanitizeNonNegative, type PricingRow } from "@/lib/pricing";
import { recordLabAttempt } from "@/lib/client";

type Preset = { scenario?: string; users?: number; requestsPerUserPerDay?: number; inputTokens?: number; outputTokens?: number; cachedInputPercent?: number; cacheWritePercent?: number };

const DEFAULTS = { users: 10_000, requestsPerUserPerDay: 8, inputTokens: 6_000, outputTokens: 700, cachedInputPercent: 50, cacheWritePercent: 5, daysPerMonth: 30, requestsPerSuccess: 1.15 };

function dateLabel(value: string | Date | null): string {
  if (!value) return "undated";
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? String(value) : d.toISOString().slice(0, 10);
}

export default function AiCostLab({ preset, simulationId, embedded = false }: { preset?: Preset; simulationId: string; embedded?: boolean }) {
  const [rows, setRows] = useState<PricingRow[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [modelA, setModelA] = useState("");
  const [modelB, setModelB] = useState("");
  const [users, setUsers] = useState(preset?.users ?? DEFAULTS.users);
  const [requestsPerUser, setRequestsPerUser] = useState(preset?.requestsPerUserPerDay ?? DEFAULTS.requestsPerUserPerDay);
  const [inputTokens, setInputTokens] = useState(preset?.inputTokens ?? DEFAULTS.inputTokens);
  const [outputTokens, setOutputTokens] = useState(preset?.outputTokens ?? DEFAULTS.outputTokens);
  const [cachedPct, setCachedPct] = useState(preset?.cachedInputPercent ?? DEFAULTS.cachedInputPercent);
  const [writePct, setWritePct] = useState(preset?.cacheWritePercent ?? DEFAULTS.cacheWritePercent);
  const [requestsPerSuccess, setRequestsPerSuccess] = useState(DEFAULTS.requestsPerSuccess);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState<boolean | null>(null);

  useEffect(() => {
    let live = true;
    fetch("/api/pricing")
      .then(async (response) => {
        const data = (await response.json()) as { rows?: PricingRow[]; error?: string };
        if (!response.ok) throw new Error(data.error || "Could not load pricing.");
        if (!live) return;
        const list = data.rows ?? [];
        setRows(list);
        if (list.length > 0) {
          setModelA(list[0].id);
          setModelB((list.find((row) => row.id !== list[0].id) ?? list[0]).id);
        }
        setLoaded(true);
      })
      .catch((error) => {
        if (!live) return;
        setLoadError(error instanceof Error ? error.message : "Could not load pricing.");
        setLoaded(true);
      });
    return () => { live = false; };
  }, []);

  const rowA = rows.find((row) => row.id === modelA) ?? rows[0];
  const rowB = rows.find((row) => row.id === modelB) ?? rows[0];

  const inputs = { users: sanitizeNonNegative(users), requestsPerUserPerDay: sanitizeNonNegative(requestsPerUser), inputTokens: sanitizeNonNegative(inputTokens), outputTokens: sanitizeNonNegative(outputTokens), cachedInputPercent: Math.max(0, Math.min(100, cachedPct)), cacheWritePercent: Math.max(0, Math.min(100, writePct)), daysPerMonth: 30 };
  const estimateA = useMemo(() => (rowA ? estimateUsageCost({ ...inputs, pricing: rowA }) : null), [rowA, users, requestsPerUser, inputTokens, outputTokens, cachedPct, writePct]); // eslint-disable-line react-hooks/exhaustive-deps
  const estimateB = useMemo(() => (rowB ? estimateUsageCost({ ...inputs, pricing: rowB }) : null), [rowB, users, requestsPerUser, inputTokens, outputTokens, cachedPct, writePct]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (cachedPct + writePct > 100) setWritePct(Math.max(0, 100 - cachedPct));
  }, [cachedPct, writePct]);

  function numberInput(value: number, setter: (n: number) => void, fallback = 0) {
    setter(Number.isFinite(value) && value >= 0 ? value : fallback);
    setSaved(null);
  }

  async function save() {
    if (!rowA || !estimateA) return;
    setSaving(true);
    const ok = await recordLabAttempt({
      simulationId,
      score: null,
      passed: null,
      summary: `AI cost estimate (${rowA.provider} ${rowA.model_id}): ${formatCurrency(estimateA.costPerRequest, rowA.currency)}/request, ${formatCurrency(estimateA.monthlyCost, rowA.currency)}/month, ${formatCompact(estimateA.monthlyInputTokens + estimateA.monthlyOutputTokens)} tokens/month`,
      result: { inputs, modelA: { provider: rowA.provider, model: rowA.model_id, monthlyCost: estimateA.monthlyCost, costPerRequest: estimateA.costPerRequest }, modelB: rowB && estimateB ? { provider: rowB.provider, model: rowB.model_id, monthlyCost: estimateB.monthlyCost } : null },
    });
    setSaved(ok);
    setSaving(false);
  }

  if (!loaded) return <div className="empty"><p>Loading editable pricing reference…</p></div>;
  if (loadError) return <div className="callout bad"><CircleAlert size={17} aria-hidden="true" /><div>{loadError}</div></div>;
  if (!rowA || !rowB || !estimateA || !estimateB) {
    return (
      <div className="empty">
        <div className="empty-icon"><Calculator size={20} aria-hidden="true" /></div>
        <h3>The pricing reference is empty</h3>
        <p>Add at least one model pricing row with a source and effective date, then return here to compare configurations.</p>
        <Link href="/resources#pricing" className="btn btn-primary btn-sm">Open pricing reference <ArrowRight size={14} aria-hidden="true" /></Link>
      </div>
    );
  }

  const monthlyDelta = estimateB.monthlyCost - estimateA.monthlyCost;
  const cheaper = monthlyDelta > 0 ? "A" : monthlyDelta < 0 ? "B" : "tie";
  const totalRequestCost = estimateA.costPerRequest || 1;
  const breakdown = [
    { label: "Uncached input", value: estimateA.costPerRequestInput, cls: "accent" },
    { label: "Cached input", value: estimateA.costPerRequestCachedInput, cls: "" },
    { label: "Cache writes", value: estimateA.costPerRequestCacheWrite, cls: "warn" },
    { label: "Output", value: estimateA.costPerRequestOutput, cls: "bad" },
  ];

  return (
    <div className="stack stack-4">
      {!embedded ? (
        <div>
          <span className="eyebrow">AI token cost calculator</span>
          <h2 style={{ marginTop: 8 }}>{preset?.scenario ?? "Estimate AI unit economics from explicit assumptions"}</h2>
          <p className="muted small" style={{ marginTop: 6 }}>Change usage and compare two pricing rows. These are estimates from your assumptions and the pricing table — not provider-reported usage or an invoice.</p>
        </div>
      ) : (
        <div className="callout"><Calculator size={17} aria-hidden="true" /><div><b>AI cost calculator:</b> start with the baseline, then change one assumption at a time. Notice which line dominates: uncached input, cached input, cache writes, or output.</div></div>
      )}

      <div className="lab-shell">
        <div className="lab-controls">
          <div className="card stack stack-3">
            <h3 style={{ fontSize: "0.94rem" }}>Usage assumptions</h3>
            <label className="field"><span className="field-label">Active users</span><input className="input input-sm" type="number" min={0} step={1000} value={users} onChange={(event) => numberInput(Number(event.target.value), setUsers)} /></label>
            <label className="field"><span className="field-label">Requests per user per day</span><input className="input input-sm" type="number" min={0} step={0.5} value={requestsPerUser} onChange={(event) => numberInput(Number(event.target.value), setRequestsPerUser)} /></label>
            <div className="grid grid-2" style={{ gap: 9 }}>
              <label className="field"><span className="field-label" style={{ fontSize: "0.78rem" }}>Avg input tokens / request</span><input className="input input-sm" type="number" min={0} step={100} value={inputTokens} onChange={(event) => numberInput(Number(event.target.value), setInputTokens)} /></label>
              <label className="field"><span className="field-label" style={{ fontSize: "0.78rem" }}>Avg output tokens / request</span><input className="input input-sm" type="number" min={0} step={50} value={outputTokens} onChange={(event) => numberInput(Number(event.target.value), setOutputTokens)} /></label>
            </div>
            <label className="field">
              <span className="field-label row row-between"><span>Cached input</span><span className="mono tiny muted">{cachedPct}% of input</span></span>
              <input type="range" min={0} max={95} step={5} value={cachedPct} onChange={(event) => { setCachedPct(Number(event.target.value)); setSaved(null); }} style={{ width: "100%", accentColor: "var(--accent)" }} />
              <span className="field-hint">{formatExact(estimateA.cachedInputTokensPerRequest)} cached tokens · {formatExact(estimateA.uncachedInputTokensPerRequest)} uncached tokens per request.</span>
            </label>
            <label className="field">
              <span className="field-label row row-between"><span>Cache writes (advanced)</span><span className="mono tiny muted">{writePct}% of input</span></span>
              <input type="range" min={0} max={Math.max(0, 100 - cachedPct)} step={1} value={Math.min(writePct, Math.max(0, 100 - cachedPct))} onChange={(event) => { setWritePct(Number(event.target.value)); setSaved(null); }} style={{ width: "100%", accentColor: "var(--accent)" }} />
              <span className="field-hint">Share of input tokens written to cache each request. In a simple model, low reuse means few writes; under heavy reuse, writes are a small share of requests.</span>
            </label>
            <label className="field"><span className="field-label">Requests per successful task</span><input className="input input-sm" type="number" min={1} step={0.05} value={requestsPerSuccess} onChange={(event) => setRequestsPerSuccess(Math.max(1, Number(event.target.value) || 1))} /><span className="field-hint">Includes retries, tool loops, and failed attempts.</span></label>
          </div>

          <div className="card stack stack-3">
            <h3 style={{ fontSize: "0.94rem" }}>Pricing rows to compare</h3>
            <label className="field"><span className="field-label">Configuration A</span><select className="select input-sm" value={rowA.id} onChange={(event) => { setModelA(event.target.value); setSaved(null); }}>{rows.map((row) => <option key={row.id} value={row.id}>{row.provider} · {row.display_name}</option>)}</select></label>
            <label className="field"><span className="field-label">Configuration B</span><select className="select input-sm" value={rowB.id} onChange={(event) => { setModelB(event.target.value); setSaved(null); }}>{rows.map((row) => <option key={row.id} value={row.id}>{row.provider} · {row.display_name}</option>)}</select></label>
            <p className="field-hint">Prices, currency, effective date, and source come from the selected rows. <Link href="/resources#pricing">Edit the reference table</Link> if a provider changes a rate.</p>
          </div>
        </div>

        <div className="lab-stage">
          <div className="lab-grid-2">
            <div className="lab-stat accent"><div className="v">{formatCurrency(estimateA.costPerRequest, rowA.currency)}</div><div className="l">A · estimated cost per request</div></div>
            <div className="lab-stat warn"><div className="v">{formatCurrency(estimateA.monthlyCost, rowA.currency)}</div><div className="l">A · estimated monthly cost (30 days)</div></div>
            <div className="lab-stat"><div className="v">{formatCurrency(estimateA.costPerUserPerMonth, rowA.currency)}</div><div className="l">A · cost per user per month</div></div>
            <div className="lab-stat"><div className="v">{formatCurrency((estimateA.costPerRequest * requestsPerSuccess), rowA.currency)}</div><div className="l">A · cost per successful task</div></div>
          </div>

          <div className="grid grid-2" style={{ alignItems: "start" }}>
            <div className="card stack stack-3">
              <div>
                <span className="mono tiny muted" style={{ letterSpacing: "0.08em", textTransform: "uppercase" }}>Configuration A</span>
                <h3 style={{ fontSize: "1rem", marginTop: 3 }}>{rowA.provider} · {rowA.model_id}</h3>
                <div className="row row-wrap" style={{ marginTop: 6 }}><span className={`pill ${rowA.is_verified ? "pill-good" : "pill-warn"}`}>{rowA.is_verified ? "Source checked when entered" : "Unverified row"}</span><span className="pill pill-outline">effective {dateLabel(rowA.effective_date)}</span></div>
              </div>
              <div className="stack stack-2">
                {breakdown.map((part) => (
                  <div className="bar-row" key={part.label}>
                    <span className="muted" style={{ fontSize: "0.76rem" }}>{part.label}</span>
                    <div className="bar-track"><div className={`bar-fill ${part.cls}`} style={{ width: `${Math.max(1, (part.value / totalRequestCost) * 100)}%` }} /></div>
                    <span className="mono tabular" style={{ fontSize: "0.68rem", textAlign: "right" }}>{Math.round((part.value / totalRequestCost) * 100)}%</span>
                  </div>
                ))}
              </div>
              <div className="code-block" style={{ fontSize: "0.7rem", lineHeight: 1.8, whiteSpace: "pre-wrap" }}>
{`cost/request = (${formatExact(estimateA.uncachedInputTokensPerRequest)} × ${rowA.input_per_million ?? 0})/1e6
             + (${formatExact(estimateA.cachedInputTokensPerRequest)} × ${rowA.cached_input_per_million ?? rowA.input_per_million ?? 0})/1e6
             + (${formatExact(estimateA.cacheWriteTokensPerRequest)} × ${rowA.cache_write_per_million ?? rowA.input_per_million ?? 0})/1e6
             + (${formatExact(outputTokens)} × ${rowA.output_per_million ?? 0})/1e6
             = ${formatCurrency(estimateA.costPerRequest, rowA.currency, 6)}`}
              </div>
              <a href={rowA.source_url ?? "#"} target="_blank" rel="noreferrer" className="small">Source: {rowA.source_url ? new URL(rowA.source_url).hostname : "not provided"} ↗</a>
            </div>

            <div className="card stack stack-3">
              <div>
                <span className="mono tiny muted" style={{ letterSpacing: "0.08em", textTransform: "uppercase" }}>Monthly tokens & cost comparison</span>
                <h3 style={{ fontSize: "1rem", marginTop: 3 }}>{formatExact(estimateA.requestsPerDay)} requests/day · {formatExact(estimateA.requestsPerMonth)}/month</h3>
              </div>
              <div className="table-wrap">
                <table className="data-table">
                  <thead><tr><th>Metric</th><th className="num">A</th><th className="num">B</th></tr></thead>
                  <tbody>
                    <tr><td>Cost / request</td><td className="num">{formatCurrency(estimateA.costPerRequest, rowA.currency, 6)}</td><td className="num">{formatCurrency(estimateB.costPerRequest, rowB.currency, 6)}</td></tr>
                    <tr><td>Daily cost</td><td className="num">{formatCurrency(estimateA.dailyCost, rowA.currency)}</td><td className="num">{formatCurrency(estimateB.dailyCost, rowB.currency)}</td></tr>
                    <tr><td><b>Monthly cost</b></td><td className="num"><b>{formatCurrency(estimateA.monthlyCost, rowA.currency)}</b></td><td className="num"><b>{formatCurrency(estimateB.monthlyCost, rowB.currency)}</b></td></tr>
                    <tr><td>Cost / user / month</td><td className="num">{formatCurrency(estimateA.costPerUserPerMonth, rowA.currency)}</td><td className="num">{formatCurrency(estimateB.costPerUserPerMonth, rowB.currency)}</td></tr>
                    <tr><td>Uncached input tokens / month</td><td className="num">{formatCompact(estimateA.monthlyUncachedInputTokens)}</td><td className="num">{formatCompact(estimateB.monthlyUncachedInputTokens)}</td></tr>
                    <tr><td>Cached input tokens / month</td><td className="num">{formatCompact(estimateA.monthlyCachedInputTokens)}</td><td className="num">{formatCompact(estimateB.monthlyCachedInputTokens)}</td></tr>
                    <tr><td>Cache-write tokens / month</td><td className="num">{formatCompact(estimateA.monthlyCacheWriteTokens)}</td><td className="num">{formatCompact(estimateB.monthlyCacheWriteTokens)}</td></tr>
                    <tr><td>Output tokens / month</td><td className="num">{formatCompact(estimateA.monthlyOutputTokens)}</td><td className="num">{formatCompact(estimateB.monthlyOutputTokens)}</td></tr>
                    <tr><td>Total input + output / month</td><td className="num">{formatCompact(estimateA.monthlyInputTokens + estimateA.monthlyOutputTokens)}</td><td className="num">{formatCompact(estimateB.monthlyInputTokens + estimateB.monthlyOutputTokens)}</td></tr>
                  </tbody>
                </table>
              </div>
              <div className="callout lime">
                <Check size={17} aria-hidden="true" />
                <div><b>Cost comparison:</b> {cheaper === "tie" ? "A and B have the same estimated monthly cost under these assumptions." : `Configuration ${cheaper} is estimated to cost ${formatCurrency(Math.abs(monthlyDelta), cheaper === "A" ? rowA.currency : rowB.currency)} less per month (${estimateA.monthlyCost > 0 ? Math.round((Math.abs(monthlyDelta) / Math.max(estimateA.monthlyCost, estimateB.monthlyCost)) * 100) : 0}% of the higher bill).`} A lower bill does <b>not</b> mean the configuration is better: compare relevance, groundedness, task success, and latency before routing work to a cheaper model.</div>
              </div>
              {[...estimateA.warnings, ...estimateB.warnings].filter((v, i, all) => all.indexOf(v) === i).map((warning) => (
                <div key={warning} className="callout warn"><CircleAlert size={16} aria-hidden="true" /><div>{warning}</div></div>
              ))}
            </div>
          </div>

          <details className="card card-soft" style={{ padding: "13px 16px" }}>
            <summary style={{ cursor: "pointer", fontWeight: 700, fontSize: "0.86rem" }}>Assumptions & how to read this estimate</summary>
            <ul style={{ margin: "10px 0 0", paddingLeft: 18, display: "flex", flexDirection: "column", gap: 5 }}>
              {estimateA.assumptions.map((line) => <li key={line} className="small muted">{line}</li>)}
              <li className="small muted">Examples of unmodelled charges: web search/tool call fees, long-context price tiers, batch discounts, hosting, vector database storage, embedding generation, taxes, and negotiated rates.</li>
            </ul>
          </details>

          <div className="row row-wrap">
            <button className="btn btn-outline" type="button" onClick={save} disabled={saving}><Save size={15} aria-hidden="true" /> {saving ? "Recording…" : "Record this estimate"}</button>
            <button className="btn btn-ghost" type="button" onClick={() => { setUsers(preset?.users ?? DEFAULTS.users); setRequestsPerUser(preset?.requestsPerUserPerDay ?? DEFAULTS.requestsPerUserPerDay); setInputTokens(preset?.inputTokens ?? DEFAULTS.inputTokens); setOutputTokens(preset?.outputTokens ?? DEFAULTS.outputTokens); setCachedPct(preset?.cachedInputPercent ?? DEFAULTS.cachedInputPercent); setWritePct(preset?.cacheWritePercent ?? DEFAULTS.cacheWritePercent); setRequestsPerSuccess(DEFAULTS.requestsPerSuccess); setSaved(null); }}>Reset assumptions</button>
            {saved === true ? <span className="pill pill-good">Saved to lab history</span> : saved === false ? <span className="pill pill-bad">Could not save</span> : null}
          </div>
        </div>
      </div>
    </div>
  );
}
