"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, Info, LoaderCircle, Ruler } from "lucide-react";
import { estimateTokenCount, estimateMessageTokens, segmentText } from "@/lib/tokens";
import { formatExact } from "@/lib/pricing";
import { postJson, recordLabAttempt } from "@/lib/client";

type PricingLite = { id: string; provider: string; model_id: string; display_name: string };
type AiStatus = { configured: boolean; provider: string | null; model: string | null; gaps: string[] };

const DEFAULT_TEXT = "System design is the art of making trade-offs explicit. A cache can cut p95 latency from 840 ms to 92 ms, but only if invalidation is handled correctly!";
const BUDGETS = [
  { value: 4_096, label: "4K example budget" },
  { value: 16_384, label: "16K example budget" },
  { value: 128_000, label: "128K example budget" },
  { value: 1_000_000, label: "1M example budget" },
];

export default function TokensLab({ simulationId, embedded = false }: { simulationId: string; embedded?: boolean }) {
  const [text, setText] = useState(DEFAULT_TEXT);
  const [rows, setRows] = useState<PricingLite[]>([]);
  const [status, setStatus] = useState<AiStatus | null>(null);
  const [selectedId, setSelectedId] = useState("");
  const [budget, setBudget] = useState(4_096);
  const [measured, setMeasured] = useState<{ tokens: number | null; reason?: string } | null>(null);
  const [measuring, setMeasuring] = useState(false);
  const [saved, setSaved] = useState<boolean | null>(null);

  useEffect(() => {
    let live = true;
    Promise.allSettled([
      fetch("/api/pricing").then((r) => r.json() as Promise<{ rows: PricingLite[] }>),
      fetch("/api/ai/status").then((r) => r.json() as Promise<{ status: AiStatus }>),
    ]).then(([pricingResult, statusResult]) => {
      if (!live) return;
      if (pricingResult.status === "fulfilled" && Array.isArray(pricingResult.value.rows)) {
        setRows(pricingResult.value.rows);
        if (pricingResult.value.rows[0]) setSelectedId(pricingResult.value.rows[0].id);
      }
      if (statusResult.status === "fulfilled") setStatus(statusResult.value.status);
    });
    return () => { live = false; };
  }, []);

  const selected = rows.find((row) => row.id === selectedId) ?? null;
  const canMeasure = Boolean(selected && status?.configured && status.provider === selected.provider.toLowerCase() && status.model === selected.model_id);
  const segments = useMemo(() => segmentText(text), [text]);
  const estimate = segments.length;
  const chars = text.length;
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const pct = Math.min(100, budget > 0 ? (estimate / budget) * 100 : 0);
  const messageEstimate = useMemo(() => estimateMessageTokens([{ role: "system", content: "You are a concise support assistant. Answer only from verified order data." }, { role: "user", content: text || " " }]), [text]);

  async function measure() {
    if (!selected) return;
    setMeasuring(true);
    setMeasured(null);
    try {
      const result = await postJson<{ measured: boolean; tokens: number | null; reason?: string }>("/api/ai/token-count", { provider: selected.provider, modelId: selected.model_id, text });
      setMeasured(result);
    } catch (error) {
      setMeasured({ tokens: null, reason: error instanceof Error ? error.message : "Measured count unavailable." });
    } finally {
      setMeasuring(false);
    }
  }

  async function record() {
    const ok = await recordLabAttempt({
      simulationId,
      score: null,
      passed: null,
      summary: `Token playground: ${estimate} illustrative tokens, ${chars} characters, ${words} words; measured ${measured?.tokens ?? "n/a"}`,
      result: { chars, words, estimate, measured: measured?.tokens ?? null, budget, provider: selected?.provider ?? null, model: selected?.model_id ?? null },
    });
    setSaved(ok);
  }

  return (
    <div className="stack stack-4">
      {!embedded ? (
        <div>
          <span className="eyebrow">Tokenisation playground</span>
          <h2 style={{ marginTop: 8 }}>Text in. Tokens out. Estimates are not invoices.</h2>
          <p className="muted small" style={{ marginTop: 6 }}>The split below is an illustrative teaching segmenter, not any provider&apos;s tokenizer. When a matching provider is configured, you can also request an official measured input-token count.</p>
        </div>
      ) : (
        <div className="callout warn"><Ruler size={17} aria-hidden="true" /><div><b>Illustrative segmenter:</b> long words break into ~4-character subword pieces, numbers group by three, and punctuation counts separately. Real tokenizers differ by model, language, whitespace handling, and content type.</div></div>
      )}

      <div className="grid grid-60-40" style={{ alignItems: "start" }}>
        <div className="stack stack-3">
          <label className="field">
            <span className="field-label">Paste text to inspect</span>
            <textarea className="textarea" style={{ minHeight: 150 }} value={text} onChange={(event) => { setText(event.target.value); setMeasured(null); setSaved(null); }} maxLength={5000} placeholder="Paste a prompt, paragraph, or code snippet…" />
          </label>
          <div className="card card-soft">
            <div className="row row-between row-wrap" style={{ marginBottom: 9 }}>
              <h3 style={{ fontSize: "0.92rem" }}>Illustrative token pieces <span className="mono tiny muted">({estimate})</span></h3>
              <span className="pill pill-outline">whitespace is merged or omitted for display</span>
            </div>
            {segments.length === 0 ? <p className="small muted">Type something to see the illustrative split.</p> : (
              <div className="chips" style={{ gap: 4 }}>
                {segments.slice(0, 260).map((piece, index) => (
                  <span key={`${index}-${piece.text}`} className="mono" style={{ fontSize: "0.72rem", padding: "3px 6px", borderRadius: 6, background: piece.kind === "punctuation" || piece.kind === "symbol" ? "var(--accent-soft)" : piece.kind === "subword" || piece.kind === "number" ? "var(--amber-soft)" : "var(--teal-soft)", color: "var(--ink)" }} title={piece.kind}>
                    {piece.text}
                  </span>
                ))}
              </div>
            )}
            {segments.length > 260 ? <p className="tiny muted" style={{ marginTop: 8 }}>Showing the first 260 pieces of {segments.length}.</p> : null}
            <p className="field-hint" style={{ marginTop: 10 }}>Teal: word-like piece · amber: subword/number split · orange: punctuation. A real tokenizer may merge spaces differently, split code or JSON differently, and use a vocabulary specific to the model.</p>
          </div>
        </div>

        <div className="stack stack-3">
          <div className="lab-grid-2">
            <div className="lab-stat accent"><div className="v">{estimate}</div><div className="l">Illustrative tokens</div></div>
            <div className="lab-stat"><div className="v">{chars.toLocaleString()}</div><div className="l">Characters</div></div>
            <div className="lab-stat"><div className="v">{words.toLocaleString()}</div><div className="l">Words</div></div>
            <div className="lab-stat"><div className="v">{estimate > 0 ? (chars / estimate).toFixed(1) : "—"}</div><div className="l">Characters per piece</div></div>
          </div>

          <div className="card stack stack-3">
            <label className="field">
              <span className="field-label">Compare with a provider pricing row</span>
              <select className="select input-sm" value={selectedId} onChange={(event) => { setSelectedId(event.target.value); setMeasured(null); }}>
                {rows.length === 0 ? <option value="">No pricing rows available</option> : null}
                {rows.map((row) => <option key={row.id} value={row.id}>{row.provider} · {row.model_id}</option>)}
              </select>
              <span className="field-hint">Rows come from the editable pricing table in Resources.</span>
            </label>
            <button className="btn btn-outline btn-sm" type="button" onClick={measure} disabled={!canMeasure || measuring || !text.trim()}>
              {measuring ? <LoaderCircle size={14} className="spin" aria-hidden="true" /> : <Ruler size={14} aria-hidden="true" />}
              {measuring ? "Counting with provider…" : "Measure with provider token counter"}
            </button>
            {!canMeasure ? (
              <p className="field-hint">
                {status?.configured
                  ? `The server is configured for ${status.provider} · ${status.model}. Choose that provider/model row to enable a measured count; otherwise this is an estimate.`
                  : "No AI provider is configured on the server. The illustrative estimate still works; measured counts become available when AI_PROVIDER, AI_API_KEY, and AI_MODEL are set."}
              </p>
            ) : (
              <p className="field-hint">The counter measures raw input text using the configured provider&apos;s official endpoint. It may still differ from a full chat request because message framing, tools, and images add tokens.</p>
            )}
            {measured ? (
              measured.tokens !== null ? (
                <div className="callout good"><Check size={16} aria-hidden="true" /><div><b>Measured input tokens: {formatExact(measured.tokens)}.</b> Illustrative estimate was {estimate}. {measured.tokens !== estimate ? "The gap shows why estimates are not a substitute for provider counting." : "This time the illustrative estimate happened to match."}</div></div>
              ) : (
                <div className="callout warn"><Info size={16} aria-hidden="true" /><div>{measured.reason ?? "Measured count unavailable; showing the illustrative estimate instead."}</div></div>
              )
            ) : null}
          </div>

          <div className="card stack stack-3">
            <div className="row row-between row-wrap">
              <label className="field grow" style={{ minWidth: 180 }}>
                <span className="field-label">Context budget (example)</span>
                <select className="select input-sm" value={budget} onChange={(event) => setBudget(Number(event.target.value))}>
                  {BUDGETS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
                </select>
              </label>
              <span className={`pill ${pct > 85 ? "pill-bad" : pct > 60 ? "pill-warn" : "pill-good"}`}>{pct.toFixed(2)}% of budget</span>
            </div>
            <div className="progress thick"><span className={pct > 85 ? "bad" : pct > 60 ? "warn" : ""} style={{ width: `${pct}%` }} /></div>
            <p className="small muted">Raw text uses about <b>{formatExact(estimate)}</b> illustrative tokens, leaving <b>{formatExact(Math.max(0, budget - estimate))}</b> of this example budget for output, tool definitions, and retrieved context. Real context limits and whether output counts toward the window depend on the provider and model.</p>
            <div className="callout"><Info size={16} aria-hidden="true" /><div>A two-message chat with a short system instruction (estimated locally, including a rough 4-token/message overhead): about <b>{messageEstimate}</b> tokens. Message framing, roles, tools, and images are provider-specific.</div></div>
          </div>

          <div className="row row-wrap">
            <button className="btn btn-outline btn-sm" type="button" onClick={record}><Check size={14} aria-hidden="true" /> Record observation</button>
            {saved === true ? <span className="pill pill-good">Saved</span> : saved === false ? <span className="pill pill-bad">Not saved</span> : null}
          </div>
        </div>
      </div>
    </div>
  );
}
