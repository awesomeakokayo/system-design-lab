"use client";

import { useMemo, useState } from "react";
import { Database, Play, RotateCcw, Save, Zap } from "lucide-react";
import {
  CACHE_DB_KEYS,
  cacheRequest,
  createCacheState,
  runCachePattern,
  type CacheConfig,
  type CacheEviction,
  type CacheState,
  type CacheStrategy,
} from "@/lib/simulators";
import { recordLabAttempt } from "@/lib/client";

type Preset = Partial<CacheConfig> & { scenario?: string; keys?: string[] };

const BURST = ["sku-1", "sku-1", "sku-2", "sku-1", "sku-3", "sku-1", "sku-2", "sku-4", "sku-1", "sku-5", "sku-1", "sku-2"];

export default function CacheLab({ preset, simulationId, embedded = false }: { preset?: Preset; simulationId: string; embedded?: boolean }) {
  const dbKeys = preset?.keys ?? CACHE_DB_KEYS;
  const config: CacheConfig = {
    capacity: preset?.capacity ?? 3,
    ttlTicks: preset?.ttlTicks ?? 12,
    eviction: preset?.eviction ?? "lru",
    strategy: preset?.strategy ?? "cache-aside",
  };
  const [ttl, setTtl] = useState(config.ttlTicks);
  const [capacity, setCapacity] = useState(config.capacity);
  const [eviction, setEviction] = useState<CacheEviction>(config.eviction);
  const [strategy, setStrategy] = useState<CacheStrategy>(config.strategy);
  const [key, setKey] = useState(dbKeys[0]);
  const [state, setState] = useState<CacheState>(() => createCacheState(dbKeys));
  const [saved, setSaved] = useState<boolean | null>(null);
  const [saving, setSaving] = useState(false);
  const activeConfig: CacheConfig = { capacity, ttlTicks: ttl, eviction, strategy };

  const totalReads = state.hits + state.misses;
  const hitRatio = totalReads > 0 ? Math.round((state.hits / totalReads) * 100) : 0;

  function reset(next?: Partial<CacheConfig>) {
    if (next) {
      if (next.ttlTicks !== undefined) setTtl(next.ttlTicks);
      if (next.capacity !== undefined) setCapacity(next.capacity);
      if (next.eviction !== undefined) setEviction(next.eviction);
      if (next.strategy !== undefined) setStrategy(next.strategy);
    }
    setState(createCacheState(dbKeys));
    setSaved(null);
  }

  function act(action: "read" | "write" | "invalidate") {
    setState((current) => cacheRequest(current, key, action, activeConfig));
    setSaved(null);
  }

  function burst() {
    setState((current) => runCachePattern(current, BURST, "read", activeConfig));
    setSaved(null);
  }

  async function saveRun() {
    setSaving(true);
    const ok = await recordLabAttempt({
      simulationId,
      score: null,
      passed: null,
      summary: `Cache lab: ${state.hits} hits / ${state.misses} misses (${hitRatio}% hit ratio), ${state.dbReads} DB reads, ${state.staleReads} stale reads`,
      result: { config: activeConfig, tick: state.tick, hits: state.hits, misses: state.misses, dbReads: state.dbReads, staleReads: state.staleReads, evictions: state.evictions, expirations: state.expirations },
    });
    setSaved(ok);
    setSaving(false);
  }

  const entries = Object.values(state.entries).sort((a, b) => a.key.localeCompare(b.key));

  return (
    <div className="stack stack-4">
      {!embedded ? (
        <div>
          <span className="eyebrow">Caching simulator</span>
          <h2 style={{ marginTop: 8 }}>{preset?.scenario ?? "Hits, misses, expiry, eviction, and stale data"}</h2>
          <p className="muted small" style={{ marginTop: 6 }}>A read is one operation; TTL is measured in operations. A cache miss reads from the simulated database. A database write without invalidation leaves the cached copy stale.</p>
        </div>
      ) : (
        <div className="callout"><Zap size={17} aria-hidden="true" /><div><b>Cache lab:</b> run the burst, then deliberately update a cached product. Watch whether you create a stale read.</div></div>
      )}

      <div className="lab-shell">
        <div className="lab-controls">
          <div className="card stack stack-3">
            <h3 style={{ fontSize: "0.94rem" }}>Cache policy</h3>
            <label className="field">
              <span className="field-label row row-between"><span>TTL</span><span className="mono tiny muted">{ttl} ops</span></span>
              <input type="range" min={2} max={30} value={ttl} onChange={(event) => { setTtl(Number(event.target.value)); setSaved(null); }} style={{ width: "100%", accentColor: "var(--accent)" }} />
              <span className="field-hint">Fewer operations before an entry expires.</span>
            </label>
            <label className="field">
              <span className="field-label row row-between"><span>Capacity</span><span className="mono tiny muted">{capacity} keys</span></span>
              <input type="range" min={1} max={6} value={capacity} onChange={(event) => { setCapacity(Number(event.target.value)); setSaved(null); }} style={{ width: "100%", accentColor: "var(--accent)" }} />
            </label>
            <div className="field">
              <span className="field-label">Eviction policy</span>
              <div className="segmented" role="group" aria-label="Eviction policy">
                {(["lru", "lfu", "fifo"] as CacheEviction[]).map((policy) => (
                  <button key={policy} type="button" className={eviction === policy ? "active" : ""} onClick={() => { setEviction(policy); setSaved(null); }}>{policy.toUpperCase()}</button>
                ))}
              </div>
            </div>
            <div className="field">
              <span className="field-label">Write strategy</span>
              <div className="segmented" role="group" aria-label="Write strategy">
                <button type="button" className={strategy === "cache-aside" ? "active" : ""} onClick={() => { setStrategy("cache-aside"); setSaved(null); }}>Cache-aside</button>
                <button type="button" className={strategy === "write-through" ? "active" : ""} onClick={() => { setStrategy("write-through"); setSaved(null); }}>Write-through</button>
              </div>
            </div>
            <button className="btn btn-ghost btn-sm" type="button" onClick={() => reset(config)}><RotateCcw size={14} aria-hidden="true" /> Reset simulation</button>
          </div>

          <div className="card stack stack-3">
            <h3 style={{ fontSize: "0.94rem" }}>Traffic</h3>
            <label className="field">
              <span className="field-label">Selected key</span>
              <select className="select input-sm" value={key} onChange={(event) => setKey(event.target.value)}>
                {dbKeys.map((item) => <option key={item} value={item}>{item} · DB v{state.db[item]?.version ?? 1}</option>)}
              </select>
            </label>
            <div className="grid grid-2" style={{ gap: 7 }}>
              <button className="btn btn-primary btn-sm" type="button" onClick={() => act("read")}>Read {key}</button>
              <button className="btn btn-outline btn-sm" type="button" onClick={() => act("write")}>Write new version</button>
              <button className="btn btn-outline btn-sm" type="button" onClick={() => act("invalidate")}>Invalidate {key}</button>
              <button className="btn btn-ghost btn-sm" type="button" onClick={burst}><Play size={14} aria-hidden="true" /> Run 12-read burst</button>
            </div>
            <p className="field-hint">Try: read <span className="mono">sku-1</span>, write a new version, read it again. Then invalidate and read again.</p>
            <button className="btn btn-outline btn-sm" type="button" onClick={saveRun} disabled={saving || state.tick === 0}><Save size={14} aria-hidden="true" /> {saving ? "Saving…" : "Record run"}</button>
            {saved === true ? <span className="small" style={{ color: "var(--green)" }}>Run recorded in lab history.</span> : saved === false ? <span className="small" style={{ color: "var(--red)" }}>Could not record run.</span> : null}
          </div>
        </div>

        <div className="lab-stage">
          <div className="lab-grid-2">
            <div className="lab-stat good"><div className="v">{hitRatio}%</div><div className="l">Hit ratio · {state.hits} hits / {state.misses} misses</div></div>
            <div className="lab-stat"><div className="v">{state.dbReads}</div><div className="l">Database reads</div></div>
            <div className="lab-stat warn"><div className="v">{state.staleReads}</div><div className="l">Stale reads served</div></div>
            <div className="lab-stat"><div className="v">{state.evictions} / {state.expirations}</div><div className="l">Evictions / expirations</div></div>
          </div>

          <div className="card">
            <div className="row row-between row-wrap" style={{ marginBottom: 10 }}>
              <h3 style={{ fontSize: "0.96rem" }}>Cache slots <span className="mono tiny muted">({entries.length}/{capacity})</span></h3>
              <span className="pill pill-outline">tick {state.tick} · TTL {ttl} · {eviction.toUpperCase()}</span>
            </div>
            <div className="chips" style={{ marginBottom: 14 }}>
              {Array.from({ length: capacity }).map((_, index) => {
                const entry = entries[index];
                if (!entry) return <span key={`empty-${index}`} className="cache-entry">empty slot</span>;
                const remaining = Math.max(0, ttl - (state.tick - entry.storedAt));
                const stale = entry.version < (state.db[entry.key]?.version ?? 1);
                return (
                  <span key={entry.key} className={`cache-entry filled ${stale ? "stale" : ""}`}>
                    {entry.key} <span className="v">v{entry.version}</span> · {remaining} ops left{stale ? " · STALE" : ""}
                  </span>
                );
              })}
            </div>
            <div className="grid grid-2" style={{ gap: 14 }}>
              <div>
                <div className="mono tiny muted" style={{ marginBottom: 7, letterSpacing: "0.07em", textTransform: "uppercase" }}>Database versions</div>
                <div className="chips">
                  {dbKeys.map((item) => {
                    const cached = state.entries[item];
                    const dbVersion = state.db[item]?.version ?? 1;
                    const stale = cached && cached.version < dbVersion;
                    return <span key={item} className={`cache-entry ${stale ? "stale" : ""}`}>{item} <span className="v">v{dbVersion}</span>{stale ? " ≠ cache" : ""}</span>;
                  })}
                </div>
              </div>
              <div>
                <div className="mono tiny muted" style={{ marginBottom: 7, letterSpacing: "0.07em", textTransform: "uppercase" }}>Read breakdown</div>
                {[
                  { label: "From cache", value: state.hits, cls: "good" },
                  { label: "From database", value: state.dbReads, cls: "" },
                ].map((row) => (
                  <div className="bar-row" key={row.label} style={{ marginBottom: 6 }}>
                    <span className="muted">{row.label}</span>
                    <div className="bar-track"><div className={`bar-fill ${row.cls}`} style={{ width: `${Math.min(100, totalReads ? (row.value / totalReads) * 100 : 0)}%` }} /></div>
                    <span className="mono tabular" style={{ textAlign: "right" }}>{row.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="card">
            <h3 style={{ fontSize: "0.96rem", marginBottom: 10 }}>Event log</h3>
            {state.log.length === 0 ? (
              <p className="small muted">No operations yet. Send a read or run the burst.</p>
            ) : (
              <div className="lab-log" aria-live="polite">
                {state.log.map((entry, index) => (
                  <div key={`${entry.tick}-${index}`} className={`lab-log-item ${entry.result === "hit" ? "ok" : entry.result === "expire" || entry.stale || entry.result === "evict" ? "warn" : ""}`}>
                    <span className="tick">t{String(entry.tick).padStart(2, "0")}</span>
                    <span><b className="mono" style={{ fontSize: "0.72rem" }}>{entry.key}</b> · {entry.detail}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="callout">
            <Database size={17} aria-hidden="true" />
            <div><b>Assumptions:</b> one cache instance, single-threaded teaching model, no network latency, TTL counted in operations, misses always populate the cache, and database writes never fail. Real caches add replication, hot-key contention, stampedes, and invalidation races.</div>
          </div>
        </div>
      </div>
    </div>
  );
}
