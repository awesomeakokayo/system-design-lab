"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, CircleAlert, ExternalLink, Pencil, Plus, Trash2, X } from "lucide-react";
import { formatCurrency, type PricingRow } from "@/lib/pricing";
import { postJson } from "@/lib/client";

type FormState = {
  provider: string;
  modelId: string;
  displayName: string;
  inputPerMillion: string;
  cachedInputPerMillion: string;
  outputPerMillion: string;
  cacheWritePerMillion: string;
  currency: string;
  effectiveDate: string;
  sourceUrl: string;
  notes: string;
  isVerified: boolean;
};

const EMPTY: FormState = { provider: "", modelId: "", displayName: "", inputPerMillion: "", cachedInputPerMillion: "", outputPerMillion: "", cacheWritePerMillion: "", currency: "USD", effectiveDate: new Date().toISOString().slice(0, 10), sourceUrl: "", notes: "", isVerified: false };

function fromRow(row: PricingRow): FormState {
  const str = (value: number | string | null) => (value === null || value === undefined ? "" : String(value));
  const date = row.effective_date ? (typeof row.effective_date === "string" ? row.effective_date.slice(0, 10) : new Date(row.effective_date).toISOString().slice(0, 10)) : "";
  return {
    provider: row.provider,
    modelId: row.model_id,
    displayName: row.display_name,
    inputPerMillion: str(row.input_per_million),
    cachedInputPerMillion: str(row.cached_input_per_million),
    outputPerMillion: str(row.output_per_million),
    cacheWritePerMillion: str(row.cache_write_per_million),
    currency: row.currency || "USD",
    effectiveDate: date,
    sourceUrl: row.source_url ?? "",
    notes: row.notes ?? "",
    isVerified: Boolean(row.is_verified),
  };
}

function parsePrice(value: string): number | null {
  if (value.trim() === "") return null;
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? n : NaN;
}

function dateLabel(value: string | Date | null): string {
  if (!value) return "—";
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? String(value) : d.toISOString().slice(0, 10);
}

export default function PricingTableEditor({ initialRows, canEdit }: { initialRows: PricingRow[]; canEdit: boolean }) {
  const [rows, setRows] = useState(initialRows);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function openCreate() {
    setEditingId(null);
    setForm({ ...EMPTY, effectiveDate: new Date().toISOString().slice(0, 10) });
    setError(null);
    setMessage(null);
    setFormOpen(true);
  }

  function openEdit(row: PricingRow) {
    setEditingId(row.id);
    setForm(fromRow(row));
    setError(null);
    setMessage(null);
    setFormOpen(true);
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    const parsed = {
      inputPerMillion: parsePrice(form.inputPerMillion),
      cachedInputPerMillion: parsePrice(form.cachedInputPerMillion),
      outputPerMillion: parsePrice(form.outputPerMillion),
      cacheWritePerMillion: parsePrice(form.cacheWritePerMillion),
    };
    if (Object.values(parsed).some((v) => typeof v === "number" && Number.isNaN(v))) {
      setError("Prices must be non-negative numbers, or blank when the provider does not charge that category.");
      return;
    }
    if (parsed.inputPerMillion === null) {
      setError("An input price is required for the calculator (enter 0 if the input is free).");
      return;
    }
    const payload = {
      provider: form.provider.trim(),
      modelId: form.modelId.trim(),
      displayName: form.displayName.trim(),
      ...parsed,
      currency: form.currency.trim().toUpperCase(),
      effectiveDate: form.effectiveDate || null,
      sourceUrl: form.sourceUrl.trim() || null,
      notes: form.notes.trim() || null,
      isVerified: form.isVerified,
    };
    setBusy(true);
    try {
      const data = editingId
        ? await postJson<{ rows: PricingRow[] }>(`/api/pricing/${editingId}`, payload, "PATCH")
        : await postJson<{ rows: PricingRow[] }>("/api/pricing", payload);
      setRows(data.rows);
      setMessage(editingId ? "Pricing row updated. New estimates use the updated values." : "Pricing row added. It is now available in the cost and prompt-caching labs.");
      setFormOpen(false);
      setEditingId(null);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save the pricing row.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(row: PricingRow) {
    if (!window.confirm(`Delete the pricing row for ${row.provider} · ${row.model_id}? Estimates that used it will need another row.`)) return;
    setError(null);
    setMessage(null);
    setBusy(true);
    try {
      const data = await postJson<{ rows: PricingRow[] }>(`/api/pricing/${row.id}`, undefined, "DELETE");
      setRows(data.rows);
      setMessage("Pricing row deleted.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not delete the pricing row.");
    } finally {
      setBusy(false);
    }
  }

  const inputProps = { className: "input input-sm" };

  return (
    <div className="stack stack-4">
      <div className="row row-between row-wrap">
        <p className="small muted" style={{ margin: 0, maxWidth: "64ch" }}>Editable and sourced. The calculators read these rows at runtime.</p>
        {canEdit ? (
          <button type="button" className="btn btn-primary" onClick={openCreate}><Plus size={16} aria-hidden="true" /> Add pricing row</button>
        ) : (
          <Link href="/settings#account" className="btn btn-primary"><Plus size={16} aria-hidden="true" /> Create an account to edit</Link>
        )}
      </div>

      {!canEdit ? <div className="callout"><CircleAlert size={17} aria-hidden="true" /><div><b>Guest session:</b> every row works in the labs, but editing needs an account. Creating one keeps your progress.</div></div> : null}
      {error ? <div className="callout bad" role="alert"><CircleAlert size={17} aria-hidden="true" /><div>{error}</div></div> : null}
      {message ? <div className="callout good" role="status"><Check size={17} aria-hidden="true" /><div>{message}</div></div> : null}

      {formOpen && canEdit ? (
        <form className="card stack stack-4" onSubmit={submit} style={{ borderColor: "var(--teal)" }}>
          <div className="row row-between row-wrap"><h3 style={{ fontSize: "1.02rem" }}>{editingId ? "Edit pricing row" : "New pricing row"}</h3><button type="button" className="btn btn-ghost btn-sm" onClick={() => { setFormOpen(false); setEditingId(null); setError(null); }}><X size={15} aria-hidden="true" /> Cancel</button></div>
          <div className="grid grid-3" style={{ gap: 12 }}>
            <label className="field"><span className="field-label">Provider</span><input {...inputProps} value={form.provider} onChange={(e) => update("provider", e.target.value)} required maxLength={60} placeholder="OpenAI" /></label>
            <label className="field"><span className="field-label">Model identifier</span><input {...inputProps} value={form.modelId} onChange={(e) => update("modelId", e.target.value)} required maxLength={120} placeholder="Exact API model id" /></label>
            <label className="field"><span className="field-label">Display name</span><input {...inputProps} value={form.displayName} onChange={(e) => update("displayName", e.target.value)} required maxLength={160} placeholder="Human-readable label and tier" /></label>
            <label className="field"><span className="field-label">Input / 1M tokens *</span><input {...inputProps} type="number" min={0} step="any" value={form.inputPerMillion} onChange={(e) => update("inputPerMillion", e.target.value)} required placeholder="e.g. 2.00" /></label>
            <label className="field"><span className="field-label">Cached input / 1M</span><input {...inputProps} type="number" min={0} step="any" value={form.cachedInputPerMillion} onChange={(e) => update("cachedInputPerMillion", e.target.value)} placeholder="blank if not offered" /></label>
            <label className="field"><span className="field-label">Output / 1M tokens</span><input {...inputProps} type="number" min={0} step="any" value={form.outputPerMillion} onChange={(e) => update("outputPerMillion", e.target.value)} placeholder="e.g. 10.00" /></label>
            <label className="field"><span className="field-label">Cache write / 1M</span><input {...inputProps} type="number" min={0} step="any" value={form.cacheWritePerMillion} onChange={(e) => update("cacheWritePerMillion", e.target.value)} placeholder="blank if not applicable" /></label>
            <label className="field"><span className="field-label">Currency (ISO 4217)</span><input {...inputProps} value={form.currency} onChange={(e) => update("currency", e.target.value.toUpperCase())} required maxLength={3} pattern="[A-Za-z]{3}" placeholder="USD" /></label>
            <label className="field"><span className="field-label">Effective date</span><input {...inputProps} type="date" value={form.effectiveDate} onChange={(e) => update("effectiveDate", e.target.value)} /></label>
          </div>
          <div className="grid grid-2" style={{ gap: 12 }}>
            <label className="field"><span className="field-label">Official source URL</span><input {...inputProps} type="url" value={form.sourceUrl} onChange={(e) => update("sourceUrl", e.target.value)} placeholder="https://…" maxLength={500} /></label>
            <label className="field"><span className="field-label">Notes / tier caveats</span><input {...inputProps} value={form.notes} onChange={(e) => update("notes", e.target.value)} placeholder="Long-context tier, cache duration, batch discount…" maxLength={1000} /></label>
          </div>
          <div className="row row-between row-wrap">
            <label className="row" style={{ gap: 8, fontSize: "0.84rem" }}><input type="checkbox" checked={form.isVerified} onChange={(e) => update("isVerified", e.target.checked)} style={{ width: 17, height: 17, accentColor: "var(--teal)" }} /><span>I checked this row against the official source on or near its effective date.</span></label>
            <div className="row"><button type="button" className="btn btn-ghost" onClick={() => { setFormOpen(false); setEditingId(null); }}>Cancel</button><button type="submit" className="btn btn-primary" disabled={busy}>{busy ? "Saving…" : editingId ? "Save changes" : "Add pricing row"}</button></div>
          </div>
        </form>
      ) : null}

      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        <div className="table-wrap" style={{ margin: 0, padding: 0 }}>
          <table className="data-table">
            <thead><tr><th>Provider / model</th><th className="num">Input</th><th className="num">Cached in</th><th className="num">Output</th><th className="num">Cache write</th><th>Effective</th><th>Source</th><th>Verified</th>{canEdit ? <th aria-label="Actions" /> : null}</tr></thead>
            <tbody>
              {rows.length === 0 ? <tr><td colSpan={canEdit ? 9 : 8} style={{ padding: 26, textAlign: "center" }} className="muted">No pricing rows yet.{canEdit ? " Add one so the calculators have data." : " A registered user can add the first row."}</td></tr> : null}
              {rows.map((row) => (
                <tr key={row.id}>
                  <td style={{ minWidth: 200 }}><b style={{ fontSize: "0.86rem" }}>{row.display_name}</b><div className="tiny muted mono">{row.provider} · {row.model_id}</div>{row.notes ? <div className="tiny muted" style={{ marginTop: 4, whiteSpace: "normal", maxWidth: 280 }}>{row.notes}</div> : null}</td>
                  <td className="num">{row.input_per_million === null ? "—" : formatCurrency(Number(row.input_per_million), row.currency, 4)}</td>
                  <td className="num">{row.cached_input_per_million === null ? "—" : formatCurrency(Number(row.cached_input_per_million), row.currency, 4)}</td>
                  <td className="num">{row.output_per_million === null ? "—" : formatCurrency(Number(row.output_per_million), row.currency, 4)}</td>
                  <td className="num">{row.cache_write_per_million === null ? "—" : formatCurrency(Number(row.cache_write_per_million), row.currency, 4)}</td>
                  <td className="mono tiny" style={{ whiteSpace: "nowrap" }}>{dateLabel(row.effective_date)}</td>
                  <td>{row.source_url ? <a href={row.source_url} target="_blank" rel="noreferrer" className="small row" style={{ gap: 4, alignItems: "center" }}>source <ExternalLink size={12} aria-hidden="true" /></a> : <span className="tiny muted">none</span>}</td>
                  <td><span className={`pill ${row.is_verified ? "pill-good" : "pill-warn"}`}>{row.is_verified ? "checked" : "unverified"}</span></td>
                  {canEdit ? (
                    <td style={{ whiteSpace: "nowrap" }}>
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => openEdit(row)} disabled={busy} aria-label={`Edit ${row.model_id}`}><Pencil size={14} aria-hidden="true" /></button>
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => remove(row)} disabled={busy} aria-label={`Delete ${row.model_id}`}><Trash2 size={14} aria-hidden="true" /></button>
                    </td>
                  ) : null}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="callout">
        <CircleAlert size={17} aria-hidden="true" />
        <div><b>Prices are per 1,000,000 tokens unless the row notes say otherwise.</b> Real invoices can also include batch discounts, long-context or priority tiers, fast-mode premiums, data-residency uplifts, tool call fees, taxes, and negotiated rates. A blank cached-input or cache-write price means the estimator falls back to the standard input rate and flags the assumption — it does not mean those tokens are free.</div>
      </div>
    </div>
  );
}
