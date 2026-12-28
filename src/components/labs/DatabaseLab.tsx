"use client";

import { useMemo, useState } from "react";
import { CircleAlert, Database, Play, Save } from "lucide-react";
import { recordLabAttempt } from "@/lib/client";
import { formatCompact, formatExact } from "@/lib/pricing";

type Tab = "index" | "transactions" | "replication";
type Preset = { tab?: Tab; scenario?: string };

function simulateDebits(strategy: "naive" | "atomic" | "pessimistic" | "optimistic", amount: number) {
  const start = 100;
  const steps: string[] = [];
  if (strategy === "naive") {
    steps.push("T1 reads balance = 100.");
    steps.push("T2 reads balance = 100 (both reads happen before either write).");
    steps.push(`T1 writes ${100 - amount}.`);
    steps.push(`T2 writes ${100 - amount}, overwriting T1's update.`);
    return {
      finalBalance: 100 - amount,
      expectedBalance: Math.max(0, 100 - 2 * amount),
      anomalies: ["Lost update: one debit vanished", ...(2 * amount > 100 ? ["Balance went negative relative to total debits — no overdraft check"] : [])],
      rejected: 0,
      steps,
    };
  }
  if (strategy === "atomic") {
    const afterFirst = start - amount;
    steps.push(`T1 runs UPDATE ... SET balance = balance - amount WHERE balance >= amount → 1 row updated; balance becomes ${afterFirst}.`);
    steps.push(`T2 runs the same conditional update against the committed value ${afterFirst}.`);
    if (afterFirst >= amount) {
      steps.push(`T2 succeeds; balance becomes ${afterFirst - amount}.`);
      return { finalBalance: afterFirst - amount, expectedBalance: start - 2 * amount, anomalies: [], rejected: 0, steps };
    }
    steps.push("T2 matches 0 rows → rejected as insufficient funds.");
    return { finalBalance: afterFirst, expectedBalance: Math.max(0, start - 2 * amount), anomalies: [], rejected: 1, steps };
  }
  if (strategy === "pessimistic") {
    steps.push("T1 executes SELECT ... FOR UPDATE and locks the wallet row.");
    steps.push(`T1 debits ${amount} and commits; balance is ${start - amount}.`);
    steps.push("T2 was blocked on the row lock. It now reads the committed balance.");
    if (start - amount >= amount) {
      steps.push(`T2 debits ${amount} and commits; balance is ${start - 2 * amount}.`);
      return { finalBalance: start - 2 * amount, expectedBalance: start - 2 * amount, anomalies: [], rejected: 0, steps };
    }
    steps.push("T2 sees insufficient funds → rejected.");
    return { finalBalance: start - amount, expectedBalance: Math.max(0, start - 2 * amount), anomalies: [], rejected: 1, steps };
  }
  steps.push("T1 and T2 both read balance = 100 and version = 1.");
  steps.push("T1 runs UPDATE ... SET balance = balance - amount, version = 2 WHERE version = 1 → 1 row updated, commits.");
  steps.push("T2 runs the same update WHERE version = 1 → 0 rows updated (version conflict).");
  const afterFirst = start - amount;
  if (afterFirst >= amount) {
    steps.push(`T2 reloads balance = ${afterFirst}, version = 2, retries, and commits; balance = ${start - 2 * amount}.`);
    return { finalBalance: start - 2 * amount, expectedBalance: start - 2 * amount, anomalies: [], rejected: 0, steps };
  }
  steps.push("T2 reloads the row, sees insufficient funds, and returns a business error. No lost update.");
  return { finalBalance: afterFirst, expectedBalance: Math.max(0, start - 2 * amount), anomalies: [], rejected: 1, steps };
}

export default function DatabaseLab({ preset, simulationId, embedded = false }: { preset?: Preset; simulationId: string; embedded?: boolean }) {
  const [tab, setTab] = useState<Tab>(preset?.tab ?? "index");
  const [saved, setSaved] = useState<boolean | null>(null);

  // Index demo
  const [rows, setRows] = useState(1_000_000);
  const [hasIndex, setHasIndex] = useState(true);
  const [query, setQuery] = useState<"customer_recent" | "created_only" | "lower_email">("customer_recent");
  const indexResult = useMemo(() => {
    const canUseIndex = hasIndex && query === "customer_recent";
    const examined = canUseIndex ? Math.min(rows, 20 + Math.ceil(Math.log2(rows))) : rows;
    const pages = canUseIndex ? 6 : Math.ceil(rows / 100);
    const ms = canUseIndex ? Number((2 + Math.log2(rows) * 0.4).toFixed(1)) : Math.round(15 + rows / 6000);
    return { canUseIndex, examined, pages, ms };
  }, [rows, hasIndex, query]);

  // Transaction demo
  const [amount, setAmount] = useState(30);
  const [strategy, setStrategy] = useState<"naive" | "atomic" | "pessimistic" | "optimistic">("naive");
  const [txn, setTxn] = useState<ReturnType<typeof simulateDebits> | null>(null);

  // Replication demo
  const [mode, setMode] = useState<"async" | "sync">("async");
  const [lag, setLag] = useState(3);
  const [writeRate, setWriteRate] = useState(200);
  const [routing, setRouting] = useState<"replica" | "primary" | "wait">("replica");
  const [replicationResult, setReplicationResult] = useState<{ read: string; stale: boolean; extraLatencyMs: number; rpoWrites: number; failover: string } | null>(null);

  async function save(summary: string, result: Record<string, unknown>, score: number | null = null, passed: boolean | null = null) {
    const ok = await recordLabAttempt({ simulationId, score, passed, summary, result });
    setSaved(ok);
  }

  function runTransactions() {
    const outcome = simulateDebits(strategy, amount);
    setTxn(outcome);
    void save(`Transactions (${strategy}, debit ${amount}): final balance ${outcome.finalBalance}, rejected ${outcome.rejected}, anomalies ${outcome.anomalies.length}`, { strategy, amount, ...outcome }, outcome.anomalies.length === 0 ? 100 : 20, outcome.anomalies.length === 0);
  }

  function simulateReadAfterWrite() {
    const stale = mode === "async" && routing === "replica" && lag > 0;
    const extraLatencyMs = mode === "async" && routing === "wait" ? lag * 1000 : 0;
    setReplicationResult({
      read: stale
        ? `Read from replica returns the OLD value: the write is still ${lag}s behind.`
        : routing === "primary"
          ? "Read from primary returns the new value immediately."
          : routing === "wait"
            ? `Read waits for the replica to reach the write's position (${lag}s) and then returns the new value.`
            : "Synchronous replication acknowledged the write only after the replica applied it; the read is fresh.",
      stale,
      extraLatencyMs,
      rpoWrites: mode === "async" ? lag * writeRate : 0,
      failover: mode === "async"
        ? `If the primary fails before replication catches up, roughly ${formatExact(lag * writeRate)} writes committed in the last ${lag}s may be lost (data-loss window; RPO estimate).`
        : "A synchronous replica is already caught up, so acknowledged writes are not lost on failover (RPO 0 for those writes). The cost is higher write latency and availability tied to the replica.",
    });
  }

  function simulateFailover() {
    const stale = mode === "async" && routing === "replica" && lag > 0;
    const rpoWrites = mode === "async" ? lag * writeRate : 0;
    setReplicationResult({
      read: "Primary has failed. Clients are reconnecting while a replica is promoted.",
      stale,
      extraLatencyMs: 0,
      rpoWrites,
      failover: mode === "async"
        ? `Async replica promoted. Up to ${formatExact(rpoWrites)} recently acknowledged writes may be missing. Clients must tolerate retries and possible duplicate processing. Actual RTO depends on detection and promotion automation.`
        : "Synchronous replica promoted with all acknowledged writes. Capacity is now reduced (one fewer replica); watch for elevated load and latency.",
    });
  }

  return (
    <div className="stack stack-4">
      {!embedded ? (
        <div>
          <span className="eyebrow">Database workbench</span>
          <h2 style={{ marginTop: 8 }}>{preset?.scenario ?? "Indexes, concurrent writes, and replication"}</h2>
          <p className="muted small" style={{ marginTop: 6 }}>Three small workbenches, each with explicit simplifying assumptions. Switch tabs to connect the mechanism to the outcome.</p>
        </div>
      ) : null}

      <div className="tabs" role="tablist" aria-label="Database workbench">
        <button type="button" role="tab" aria-selected={tab === "index"} className={`tab ${tab === "index" ? "active" : ""}`} onClick={() => setTab("index")}>Index lookup</button>
        <button type="button" role="tab" aria-selected={tab === "transactions"} className={`tab ${tab === "transactions" ? "active" : ""}`} onClick={() => setTab("transactions")}>Concurrent debits</button>
        <button type="button" role="tab" aria-selected={tab === "replication"} className={`tab ${tab === "replication" ? "active" : ""}`} onClick={() => setTab("replication")}>Replication & failover</button>
      </div>

      {tab === "index" ? (
        <div className="lab-shell">
          <div className="lab-controls">
            <div className="card stack stack-3">
              <h3 style={{ fontSize: "0.94rem" }}>Table & index</h3>
              <label className="field">
                <span className="field-label row row-between"><span>Orders table rows</span><span className="mono tiny muted">{formatCompact(rows)}</span></span>
                <input type="range" min={10_000} max={5_000_000} step={10_000} value={rows} onChange={(event) => setRows(Number(event.target.value))} style={{ width: "100%", accentColor: "var(--accent)" }} />
              </label>
              <label className="row row-between" style={{ fontSize: "0.85rem" }}><span><b>Index on</b> <span className="mono">(customer_id, created_at)</span></span><input type="checkbox" checked={hasIndex} onChange={(event) => setHasIndex(event.target.checked)} style={{ width: 18, height: 18, accentColor: "var(--teal)" }} /></label>
              <div className="field">
                <span className="field-label">Query</span>
                <div className="stack stack-2">
                  {([
                    ["customer_recent", "WHERE customer_id = 42 ORDER BY created_at DESC LIMIT 20"],
                    ["created_only", "WHERE created_at > now() - interval '1 day'"],
                    ["lower_email", "WHERE lower(email) = 'ada@example.com'"],
                  ] as const).map(([id, sql]) => (
                    <button key={id} type="button" className={`choice-card ${query === id ? "selected" : ""}`} onClick={() => setQuery(id)} aria-pressed={query === id}>
                      <span className="mono" style={{ fontSize: "0.72rem", color: "var(--ink)" }}>{sql}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <div className="lab-stage">
            <div className="lab-grid-3">
              <div className={`lab-stat ${indexResult.canUseIndex ? "good" : "bad"}`}><div className="v">{formatCompact(indexResult.examined)}</div><div className="l">Rows examined</div></div>
              <div className="lab-stat"><div className="v">{formatExact(indexResult.pages)}</div><div className="l">Pages read (illustrative)</div></div>
              <div className="lab-stat"><div className="v">{indexResult.ms} ms</div><div className="l">Estimated query time</div></div>
            </div>
            <div className="card stack stack-3">
              <h3 style={{ fontSize: "0.98rem" }}>{indexResult.canUseIndex ? "Index seek + ordered leaf scan" : "Full table scan"}</h3>
              <div className="stack stack-2">
                <div className="bar-row"><span className="muted">Rows examined</span><div className="bar-track"><div className={`bar-fill ${indexResult.canUseIndex ? "" : "bad"}`} style={{ width: `${Math.max(1.5, (indexResult.examined / rows) * 100)}%` }} /></div><span className="mono tabular" style={{ textAlign: "right" }}>{formatCompact(indexResult.examined)}</span></div>
                <div className="bar-row"><span className="muted">Rows returned</span><div className="bar-track"><div className="bar-fill" style={{ width: `${Math.max(1, (20 / rows) * 100)}%` }} /></div><span className="mono tabular" style={{ textAlign: "right" }}>20</span></div>
              </div>
              <p className="small" style={{ color: "var(--ink-2)" }}>
                {indexResult.canUseIndex
                  ? "The query constrains the leading column with equality and orders by the second column, so the B-tree can seek directly to customer 42 and read the first 20 matching entries in order. It never reads the other ~999,980 rows."
                  : query === "created_only"
                    ? "The index leads with customer_id, so a predicate only on created_at cannot seek efficiently. Without a separate index on created_at, the engine scans the table. Column order in a composite index matters."
                    : "The predicate wraps email in lower(), so a plain B-tree index on email does not match the expression. A full scan may be used unless you create an expression index on lower(email) that matches the query."}
              </p>
              <div className="row row-wrap">
                <button className="btn btn-outline btn-sm" type="button" onClick={() => void save(`Index lab: ${indexResult.canUseIndex ? "index used" : "full scan"}, ${formatCompact(indexResult.examined)} rows, ${indexResult.ms} ms`, { rows, hasIndex, query, ...indexResult })}><Save size={14} aria-hidden="true" /> Record observation</button>
                {saved === true ? <span className="pill pill-good">Saved</span> : saved === false ? <span className="pill pill-bad">Not saved</span> : null}
              </div>
            </div>
            <div className="callout"><Database size={17} aria-hidden="true" /><div><b>Assumptions:</b> 100 rows per page, uniform data, B-tree height ≈ log₂(rows), 20-row LIMIT, no buffer-cache effects or network latency. Real query plans depend on statistics, selectivity, bloat, and the optimizer. Always confirm with <code className="mono">EXPLAIN (ANALYZE, BUFFERS)</code>.</div></div>
          </div>
        </div>
      ) : null}

      {tab === "transactions" ? (
        <div className="lab-grid-2" style={{ alignItems: "start" }}>
          <div className="card stack stack-3">
            <h3 style={{ fontSize: "0.96rem" }}>Two concurrent debits from one wallet</h3>
            <p className="small muted">Starting balance: 100 (integer units). Two requests each try to debit the same amount at the same time.</p>
            <label className="field">
              <span className="field-label row row-between"><span>Debit per request</span><span className="mono tiny muted">{amount}</span></span>
              <input type="range" min={10} max={80} step={5} value={amount} onChange={(event) => { setAmount(Number(event.target.value)); setTxn(null); }} style={{ width: "100%", accentColor: "var(--accent)" }} />
            </label>
            <div className="field">
              <span className="field-label">Concurrency strategy</span>
              <div className="stack stack-2">
                {([
                  ["naive", "Read-modify-write", "SELECT balance; compute in app; UPDATE balance = new value."],
                  ["atomic", "Atomic conditional update", "UPDATE wallets SET balance = balance - $1 WHERE id = $2 AND balance >= $1."],
                  ["pessimistic", "Pessimistic lock", "SELECT ... FOR UPDATE, then debit and commit inside one transaction."],
                  ["optimistic", "Optimistic version check", "Read version; UPDATE ... WHERE version = $old; retry if 0 rows updated."],
                ] as const).map(([id, label, desc]) => (
                  <button key={id} type="button" className={`choice-card ${strategy === id ? "selected" : ""}`} onClick={() => { setStrategy(id); setTxn(null); }} aria-pressed={strategy === id}>
                    <b>{label}</b><span>{desc}</span>
                  </button>
                ))}
              </div>
            </div>
            <button className="btn btn-primary" type="button" onClick={runTransactions}><Play size={15} aria-hidden="true" /> Run both requests</button>
          </div>
          <div className="stack stack-3">
            {txn ? (
              <div className={`feedback-panel ${txn.anomalies.length === 0 ? "good" : "bad"}`} role="status">
                <div className="feedback-head"><CircleAlert size={18} aria-hidden="true" /> Final balance: {txn.finalBalance} · expected after both debits: {txn.expectedBalance}</div>
                <div className="feedback-body">
                  <ol className="list-clean stack stack-2">
                    {txn.steps.map((step, index) => <li key={index} className="row row-start" style={{ gap: 8, fontSize: "0.86rem" }}><span className="pill pill-outline">{index + 1}</span><span>{step}</span></li>)}
                  </ol>
                  {txn.anomalies.length > 0 ? (
                    <div className="callout bad"><CircleAlert size={16} aria-hidden="true" /><div><b>What went wrong:</b> {txn.anomalies.join("; ")}. The second request overwrote the first request&apos;s committed result.</div></div>
                  ) : (
                    <div className="callout good"><CircleAlert size={16} aria-hidden="true" /><div><b>Consistent outcome.</b> {txn.rejected ? "One request was rejected for insufficient funds instead of overdrawing the wallet." : "Both debits were applied exactly once."} {strategy === "optimistic" ? "The losing transaction retried and re-evaluated the business rule." : strategy === "pessimistic" ? "The second transaction waited for the lock and saw the committed value." : "The database evaluated the balance condition at write time."}</div></div>
                  )}
                  {saved === true ? <span className="pill pill-good" style={{ alignSelf: "flex-start" }}>Attempt recorded</span> : null}
                </div>
              </div>
            ) : (
              <div className="empty"><div className="empty-icon"><Database size={20} aria-hidden="true" /></div><h3>Run the collision</h3><p>Pick a strategy and run both requests. Try the naive strategy with a debit of 60: both requests can “succeed” while 120 leaves a balance that started at 100.</p></div>
            )}
          </div>
        </div>
      ) : null}

      {tab === "replication" ? (
        <div className="lab-grid-2" style={{ alignItems: "start" }}>
          <div className="card stack stack-3">
            <h3 style={{ fontSize: "0.96rem" }}>Primary → replica</h3>
            <div className="field">
              <span className="field-label">Replication mode</span>
              <div className="segmented">
                <button type="button" className={mode === "async" ? "active" : ""} onClick={() => { setMode("async"); setReplicationResult(null); }}>Asynchronous</button>
                <button type="button" className={mode === "sync" ? "active" : ""} onClick={() => { setMode("sync"); setReplicationResult(null); }}>Synchronous</button>
              </div>
            </div>
            <label className="field">
              <span className="field-label row row-between"><span>Replication lag</span><span className="mono tiny muted">{mode === "sync" ? "0 s (caught up before ack)" : `${lag} s`}</span></span>
              <input type="range" min={0} max={10} value={lag} disabled={mode === "sync"} onChange={(event) => { setLag(Number(event.target.value)); setReplicationResult(null); }} style={{ width: "100%", accentColor: "var(--accent)" }} />
            </label>
            <label className="field">
              <span className="field-label row row-between"><span>Write rate</span><span className="mono tiny muted">{writeRate} writes/s</span></span>
              <input type="range" min={10} max={1000} step={10} value={writeRate} onChange={(event) => { setWriteRate(Number(event.target.value)); setReplicationResult(null); }} style={{ width: "100%", accentColor: "var(--accent)" }} />
            </label>
            <div className="field">
              <span className="field-label">Where does the user&apos;s next read go?</span>
              <div className="segmented">
                <button type="button" className={routing === "replica" ? "active" : ""} onClick={() => { setRouting("replica"); setReplicationResult(null); }}>Replica</button>
                <button type="button" className={routing === "primary" ? "active" : ""} onClick={() => { setRouting("primary"); setReplicationResult(null); }}>Primary</button>
                <button type="button" className={routing === "wait" ? "active" : ""} onClick={() => { setRouting("wait"); setReplicationResult(null); }}>Wait for replay</button>
              </div>
            </div>
            <div className="row row-wrap">
              <button className="btn btn-primary" type="button" onClick={simulateReadAfterWrite}><Play size={15} aria-hidden="true" /> Write, then read immediately</button>
              <button className="btn btn-outline" type="button" onClick={simulateFailover}>Fail over primary</button>
            </div>
          </div>
          <div className="stack stack-3">
            {replicationResult ? (
              <div className={`feedback-panel ${replicationResult.stale ? "bad" : "good"}`} role="status">
                <div className="feedback-head"><CircleAlert size={18} aria-hidden="true" /> {replicationResult.stale ? "Read-your-writes violated" : "Read reflects the acknowledged write"}</div>
                <div className="feedback-body">
                  <p><b>Read:</b> {replicationResult.read}</p>
                  {replicationResult.extraLatencyMs > 0 ? <span className="pill pill-warn" style={{ alignSelf: "flex-start" }}>Read delayed by about {replicationResult.extraLatencyMs} ms</span> : null}
                  <div className="callout info"><CircleAlert size={16} aria-hidden="true" /><div><b>Worst-case data-loss window:</b> {formatExact(replicationResult.rpoWrites)} writes ({mode === "async" ? `${lag}s × ${writeRate} writes/s` : "synchronous replica acknowledged every write"}). This is an RPO estimate, not a guarantee: actual loss depends on which writes reached the promoted replica.</div></div>
                  <p className="small muted">{replicationResult.failover}</p>
                  <div className="row row-wrap">
                    <button className="btn btn-outline btn-sm" type="button" onClick={() => void save(`Replication (${mode}, lag ${lag}s, route ${routing}): ${replicationResult.stale ? "stale read" : "fresh read"}, RPO estimate ${replicationResult.rpoWrites} writes`, { mode, lag, writeRate, routing, stale: replicationResult.stale, rpoWrites: replicationResult.rpoWrites }, replicationResult.stale ? 40 : 100, !replicationResult.stale)}><Save size={14} aria-hidden="true" /> Record observation</button>
                    {saved === true ? <span className="pill pill-good">Saved</span> : saved === false ? <span className="pill pill-bad">Not saved</span> : null}
                  </div>
                </div>
              </div>
            ) : (
              <div className="empty"><div className="empty-icon"><Database size={20} aria-hidden="true" /></div><h3>Test a read after a write</h3><p>Choose asynchronous replication with reads routed to the replica, then write and read immediately. After that, try synchronous replication or routing the user&apos;s own reads to the primary.</p></div>
            )}
            <div className="callout"><CircleAlert size={17} aria-hidden="true" /><div><b>Assumptions:</b> one primary and one replica, constant write rate, a fixed lag independent of load, and a failover that promotes the replica. Real synchronous replication still has failure cases (for example, a replica that acknowledges but loses data on certain failures), and sync mode raises write latency or reduces availability if the replica is unreachable.</div></div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
