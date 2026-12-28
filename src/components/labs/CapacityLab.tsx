"use client";

import { useMemo, useState } from "react";
import { Calculator, Check, Info } from "lucide-react";
import { estimateCapacity, type CapacityInputs } from "@/lib/simulators";
import { formatCompact, formatExact } from "@/lib/pricing";
import { recordLabAttempt } from "@/lib/client";

const DEFAULTS: CapacityInputs = {
  dailyActiveUsers: 2_000_000,
  requestsPerUserPerDay: 25,
  payloadKb: 2,
  responseKb: 18,
  writePercent: 10,
  peakMultiplier: 4,
  retentionDays: 365,
  replicationFactor: 3,
  recordKb: 4,
};

type Preset = Partial<CapacityInputs> & { scenario?: string };

function numberValue(value: string, fallback: number): number {
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}

export default function CapacityLab({ preset, simulationId, embedded = false }: { preset?: Preset; simulationId: string; embedded?: boolean }) {
  const initial = { ...DEFAULTS, ...(preset ?? {}) };
  const [inputs, setInputs] = useState<CapacityInputs>(initial);
  const [saved, setSaved] = useState<boolean | null>(null);
  const [saving, setSaving] = useState(false);
  const result = useMemo(() => estimateCapacity(inputs), [inputs]);

  function set<K extends keyof CapacityInputs>(key: K, value: number) {
    setInputs((current) => ({ ...current, [key]: Math.max(0, value) }));
    setSaved(null);
  }

  const fields: { key: keyof CapacityInputs; label: string; hint: string; step?: number; max?: number }[] = [
    { key: "dailyActiveUsers", label: "Daily active users", hint: "People who use the product on a typical day", step: 100_000 },
    { key: "requestsPerUserPerDay", label: "Requests per user per day", hint: "Average across active users, reads and writes", step: 5 },
    { key: "payloadKb", label: "Average request size (KB)", hint: "Request body, headers excluded", step: 1 },
    { key: "responseKb", label: "Average response size (KB)", hint: "Payload returned to the client", step: 2 },
    { key: "writePercent", label: "Writes (% of requests)", hint: "The rest are reads", step: 5, max: 100 },
    { key: "peakMultiplier", label: "Peak multiplier", hint: "Peak RPS ÷ average RPS", step: 0.5 },
    { key: "retentionDays", label: "Retention (days)", hint: "How long new records are kept", step: 30 },
    { key: "replicationFactor", label: "Replication factor", hint: "Copies kept for durability / reads", step: 1 },
    { key: "recordKb", label: "Stored record size (KB)", hint: "Size added to storage per write, before indexes", step: 1 },
  ];

  async function record() {
    setSaving(true);
    const ok = await recordLabAttempt({
      simulationId,
      score: null,
      passed: null,
      summary: `Capacity estimate: ${Math.round(result.averageRps).toLocaleString()} avg RPS, ${Math.round(result.peakRps).toLocaleString()} peak RPS, ${result.replicatedStorageTb.toFixed(1)} TB replicated`,
      result: {
        inputs,
        averageRps: result.averageRps,
        peakRps: result.peakRps,
        replicatedStorageTb: result.replicatedStorageTb,
        peakBandwidthMbps: result.peakBandwidthMbps,
      },
    });
    setSaved(ok);
    setSaving(false);
  }

  return (
    <div className="stack stack-4">
      {!embedded ? (
        <div>
          <span className="eyebrow">Capacity estimator</span>
          <h2 style={{ marginTop: 8 }}>{preset?.scenario ?? "Back-of-the-envelope calculator"}</h2>
          <p className="muted small" style={{ marginTop: 6 }}>Change assumptions to see which number drives the design. The arithmetic is shown so you can reproduce it in an interview.</p>
        </div>
      ) : (
        <div className="callout"><Calculator size={17} aria-hidden="true" /><div><b>{preset?.scenario ?? "Capacity estimator"}:</b> change the assumptions and check the workbook output, not just the final RPS.</div></div>
      )}

      <div className="grid grid-2" style={{ alignItems: "start" }}>
        <div className="card card-soft stack stack-3">
          <h3 style={{ fontSize: "0.98rem" }}>Assumptions you control</h3>
          <div className="grid grid-2" style={{ gap: 12 }}>
            {fields.map((field) => (
              <label className="field" key={field.key}>
                <span className="field-label" style={{ fontSize: "0.8rem" }}>{field.label}</span>
                <input
                  className="input input-sm"
                  type="number"
                  min={0}
                  max={field.max}
                  step={field.step ?? 1}
                  value={inputs[field.key]}
                  onChange={(event) => set(field.key, numberValue(event.target.value, inputs[field.key] ?? 0))}
                />
                <span className="field-hint">{field.hint}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="stack stack-3">
          <div className="lab-grid-2">
            <div className="lab-stat accent">
              <div className="v">{formatExact(result.averageRps)}</div>
              <div className="l">Average RPS</div>
            </div>
            <div className="lab-stat warn">
              <div className="v">{formatExact(result.peakRps)}</div>
              <div className="l">Peak RPS (×{inputs.peakMultiplier})</div>
            </div>
            <div className="lab-stat">
              <div className="v">{formatExact(result.peakReadRps)} / {formatExact(result.peakWriteRps)}</div>
              <div className="l">Peak read / write RPS</div>
            </div>
            <div className="lab-stat">
              <div className="v">{result.peakBandwidthMbps.toFixed(1)} Mbps</div>
              <div className="l">Peak bandwidth</div>
            </div>
            <div className="lab-stat">
              <div className="v">{formatCompact(result.requestsPerDay, 1)}</div>
              <div className="l">Requests / day</div>
            </div>
            <div className="lab-stat good">
              <div className="v">{result.replicatedStorageTb.toFixed(1)} TB</div>
              <div className="l">Replicated retained storage</div>
            </div>
          </div>

          <div className="card card-soft">
            <div className="row row-between" style={{ marginBottom: 10 }}>
              <h3 style={{ fontSize: "0.94rem" }}>Show the work</h3>
              <span className="pill pill-outline">{formatCompact(inputs.dailyActiveUsers)} DAU</span>
            </div>
            <div className="code-block" style={{ fontSize: "0.73rem", lineHeight: 1.8, whiteSpace: "pre-wrap" }}>
{`requests/day  = ${formatCompact(inputs.dailyActiveUsers)} × ${inputs.requestsPerUserPerDay} = ${formatCompact(result.requestsPerDay)}
average RPS   = ${formatCompact(result.requestsPerDay)} ÷ 86,400 = ${formatExact(result.averageRps)}
peak RPS      = ${formatExact(result.averageRps)} × ${inputs.peakMultiplier} = ${formatExact(result.peakRps)}
writes/day    = ${formatCompact(result.requestsPerDay)} × ${inputs.writePercent}% = ${formatCompact(result.writesPerDay)}
daily storage = ${formatCompact(result.writesPerDay)} × ${inputs.recordKb} KB = ${result.rawDailyStorageGb.toFixed(2)} GB
replicated    = ${result.rawDailyStorageGb.toFixed(2)} GB × ${inputs.retentionDays} d × ${inputs.replicationFactor} ÷ 1,000
              = ${result.replicatedStorageTb.toFixed(1)} TB
peak bandwidth = ${formatExact(result.peakRps)} × (${inputs.payloadKb} + ${inputs.responseKb}) KB × 8 ÷ 1,000
               = ${result.peakBandwidthMbps.toFixed(1)} Mbps`}
            </div>
          </div>
        </div>
      </div>

      <details className="card card-soft" style={{ padding: "14px 16px" }}>
        <summary style={{ cursor: "pointer", fontWeight: 700, fontSize: "0.88rem" }} className="row"><Info size={15} aria-hidden="true" /> Model assumptions (important when quoting an estimate)</summary>
        <ul style={{ margin: "10px 0 0", paddingLeft: 18, display: "flex", flexDirection: "column", gap: 5 }}>
          {result.assumptions.map((line) => <li key={line} className="small muted">{line}</li>)}
        </ul>
      </details>

      <div className="row row-wrap">
        <button className="btn btn-outline" type="button" onClick={record} disabled={saving}>
          <Check size={15} aria-hidden="true" /> {saving ? "Recording…" : "Record this estimate"}
        </button>
        <button className="btn btn-ghost" type="button" onClick={() => { setInputs({ ...DEFAULTS, ...(preset ?? {}) }); setSaved(null); }}>Reset assumptions</button>
        {saved === true ? <span className="pill pill-good">Saved to lab history</span> : saved === false ? <span className="pill pill-bad">Could not save — session may have expired</span> : null}
      </div>
    </div>
  );
}
