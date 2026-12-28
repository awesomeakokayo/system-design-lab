"use client";

import { useMemo, useState } from "react";
import { Check, CircleAlert, CircleCheck, RotateCcw, ShieldAlert } from "lucide-react";
import { recordLabAttempt } from "@/lib/client";

type IncidentOption = { id: string; label: string; description: string; weight: number; feedback: string };
type Incident = {
  id: string;
  title: string;
  alerts: string[];
  brief: string;
  instruction: string;
  options: IncidentOption[];
  min: number;
  max: number;
  prompt: string;
  goodOutcome: string;
  badOutcome: string;
};

const INCIDENTS: Incident[] = [
  {
    id: "slow-dependency",
    title: "Slow payment provider",
    alerts: ["p95 checkout latency 8.6s ↑", "checkout thread pool active 100%", "provider timeout rate 34% ↑", "database p95 48ms (normal)"],
    brief: "The external payment provider's p95 latency jumped from 60 ms to 9 seconds. Your checkout service calls it synchronously and retries immediately on failure. Other endpoints on the same service are now timing out too.",
    instruction: "Choose the moves you would make in the next 15 minutes. Select 3–5.",
    options: [
      { id: "timeout", label: "Enforce a tight per-call deadline and return a clear failure within the request budget", description: "Stop requests waiting many seconds for a reply that will not arrive in time.", weight: 3, feedback: "Correct. A deadline bounds how long a dependency can consume your threads and connections. Non-critical side effects can move to an async retry path; the customer gets an honest result quickly." },
      { id: "breaker", label: "Wrap the provider call in a circuit breaker with a half-open probe", description: "Stop sending traffic while the dependency is failing, then test recovery carefully.", weight: 3, feedback: "Correct. A breaker fails fast while the provider is unhealthy, protects your threads, and allows a limited probe to discover recovery." },
      { id: "retry", label: "Retry idempotent payment operations at most twice with exponential backoff and jitter", description: "Give transient failures a chance without synchronising every client.", weight: 2, feedback: "Sound, with conditions. Retries help only when the operation is idempotent (use the same idempotency key) and the total retry time fits the request deadline. Backoff with jitter avoids retry storms." },
      { id: "bulkhead", label: "Isolate payment calls in their own bulkhead (separate concurrency pool)", description: "Prevent one slow dependency from exhausting shared threads and connections.", weight: 2, feedback: "Correct. A bulkhead contains the blast radius so slow payments do not take down browsing, login, or order history." },
      { id: "shed", label: "Shed or queue low-priority payment traffic once the bulkhead is full", description: "Protect the core service by rejecting work you cannot serve in time.", weight: 1, feedback: "Reasonable. Load shedding protects the rest of the system, provided the response is clear and customers are not charged without an order record." },
      { id: "immediate", label: "Retry every failed call immediately up to five times", description: "Most failures are transient, so try again right away.", weight: -3, feedback: "Harmful. Immediate retries multiply load on a dependency that is already struggling and hold your threads even longer. It can turn a slow dependency into a full outage." },
      { id: "wait", label: "Remove timeouts so no payment attempt is ever abandoned", description: "Waiting guarantees we eventually learn the outcome.", weight: -3, feedback: "Harmful. Unbounded waits exhaust threads, connections, and memory. A client timeout does not cancel the server's work automatically, and the payment outcome must be reconciled through idempotency and status queries." },
    ],
    min: 3,
    max: 5,
    prompt: "slow dependency · prevent retry amplification and contain the blast radius",
    goodOutcome: "The provider remains slow, but checkout fails within its deadline instead of consuming the whole service. Other endpoints stay healthy; retries are bounded, idempotent, and staggered. You still need to reconcile payments whose outcome is unknown.",
    badOutcome: "Threads and connections remain tied up waiting on the provider or its immediate retries. Latency spreads to unrelated endpoints, and the system looks fully down even though only one dependency is degraded.",
  },
  {
    id: "primary-failure",
    title: "Primary database fails",
    alerts: ["primary DB unreachable (connection refused)", "write error rate 100%", "read replica healthy, lag 2s before failure", "checkout retry count climbing"],
    brief: "The primary database in one availability zone has failed. The application has one asynchronous read replica in another zone. Writes are failing and clients are retrying.",
    instruction: "Choose the recovery moves you would make. Select 3–5.",
    options: [
      { id: "failover", label: "Promote the most caught-up replica and fence the old primary from accepting writes", description: "Restore writes on a single authoritative node and prevent split-brain.", weight: 3, feedback: "Correct. Promotion restores writes, while fencing prevents the old primary from accepting divergent writes if it comes back. Managed failover automates this but does not remove the data-loss window." },
      { id: "idempotent", label: "Keep client retries idempotent and reconcile in-flight payments after failover", description: "Failover can redeliver requests whose commit status is unknown.", weight: 3, feedback: "Correct. Idempotency keys and post-failover reconciliation prevent duplicate charges when clients retry operations whose first outcome is unknown." },
      { id: "backoff", label: "Reconnect with timeouts, exponential backoff, and jitter", description: "Avoid hammering the database while it is being promoted.", weight: 2, feedback: "Correct. Fast reconnect loops from every app instance create a thundering herd. Jittered backoff gives the new primary room to stabilise." },
      { id: "degraded", label: "Serve read-only catalogue traffic from the replica and show a clear message for checkout writes", description: "Preserve useful functionality while writes are unavailable.", weight: 2, feedback: "Reasonable. Graceful degradation keeps browsing available, as long as the product can tolerate stale reads and checkout clearly reports that it cannot accept writes." },
      { id: "accept-loss", label: "Tell the business that up to lag × write-rate worth of recent writes may be missing", description: "Make the asynchronous replication data-loss window explicit.", weight: 2, feedback: "Correct. Async replicas can be behind by roughly lag × write rate. Record the window, reconcile against payment providers or upstream events, and communicate the risk. This is an RPO estimate, not an exact count." },
      { id: "both", label: "Let the old primary keep serving writes while the promoted replica also accepts writes", description: "Maximise write availability on both sides.", weight: -3, feedback: "Harmful. Two primaries accepting writes create split-brain: conflicting balances, duplicate orders, and no safe automatic merge. Fencing or consensus is required to keep one authoritative writer." },
      { id: "replica-write", label: "Point all write traffic at the replica without promoting it", description: "The replica is healthy, so writes should work there.", weight: -3, feedback: "Harmful. A read replica normally rejects or cannot safely coordinate writes. Promotion (with fencing) is the controlled operation." },
      { id: "restart", label: "Restart every application instance in a tight loop until the database connects", description: "A clean restart resolves stale connection pools.", weight: -2, feedback: "Harmful. Restart storms add load and remove whatever degraded service is still possible. Drain and reconnect with backoff instead." },
    ],
    min: 3,
    max: 5,
    prompt: "primary failure · restore one authoritative writer with a known data-loss window",
    goodOutcome: "One fenced primary accepts writes again. Databases retry with jitter, clients use idempotent operations, and the team records the estimated data-loss window for reconciliation. Capacity is reduced, so you watch latency closely.",
    badOutcome: "Either writes stay unavailable, or two nodes accept conflicting writes. Clients hammer the database, and recent acknowledged writes may be silently missing without reconciliation.",
  },
  {
    id: "partition",
    title: "Network partition between regions",
    alerts: ["region A ↔ region B packet loss 100%", "wallet writes succeeding in both regions", "inventory counts diverging", "presence updates delayed"],
    brief: "A network partition separates two regions that each hold replicas of the wallet and inventory data. Users can still reach their nearest region. Some features need strict correctness; others can tolerate staleness.",
    instruction: "Choose the decisions you would make for the duration of the partition. Select 3–5.",
    options: [
      { id: "minority", label: "Route strongly consistent writes to a quorum/majority side and reject or defer them on the minority side", description: "Choose consistency over availability for the partitioned operation.", weight: 3, feedback: "Correct. When a partition prevents a quorum, the minority side cannot safely commit a linearizable write. Rejecting or deferring is how the store chooses consistency for that operation." },
      { id: "stale", label: "Let non-critical reads (presence, recommendations) serve bounded stale data with a visible freshness indicator", description: "Different features can make different consistency choices.", weight: 2, feedback: "Reasonable. CAP trade-offs are per operation. Bounded stale reads are acceptable when the product can tolerate them, but label freshness rather than pretending the data is current." },
      { id: "quorum", label: "Use quorum writes/reads with a majority of replicas to keep one side authoritative", description: "Require overlapping read and write quorums so a read sees the latest acknowledged write.", weight: 3, feedback: "Correct, with assumptions. With N replicas and W + R > N, read and write quorums overlap, so a read sees the latest acknowledged write (for that quorum configuration). The minority side cannot form a quorum." },
      { id: "idempotent", label: "Require idempotent client operations so retries after healing cannot double-apply", description: "Clients and proxies will retry ambiguous failures.", weight: 2, feedback: "Correct. Timeouts across a partition are ambiguous. Stable operation ids or idempotency keys let the server deduplicate after connectivity returns." },
      { id: "merge-wallet", label: "Accept wallet debits in both regions and merge balances later with last-write-wins", description: "Keep wallet writes available on both sides.", weight: -3, feedback: "Harmful for money. Last-write-wins can erase a debit or credit; merging balances without a conflict-free ledger risks double spend. Use a single authoritative partition, quorum, or a carefully designed conflict-free ledger with bounded rules." },
      { id: "ignore", label: "Assume the network is reliable and rely on TCP retransmission", description: "TCP will eventually deliver every packet.", weight: -3, feedback: "Harmful. TCP cannot deliver packets while the path is partitioned, and the failure can outlast any timeout. Distributed systems must treat partitions as possible and bound how long they wait." },
      { id: "clock", label: "Order conflicting wallet writes by each region's wall-clock timestamp", description: "The latest timestamp wins.", weight: -2, feedback: "Risky. Wall clocks drift and can jump. Last-write-wins on money loses operations. Even logical clocks order events but do not by themselves resolve conflicting business operations safely." },
    ],
    min: 3,
    max: 5,
    prompt: "network partition · choose per-operation consistency and availability",
    goodOutcome: "One side remains authoritative for wallet and inventory writes; the minority side defers them and keeps non-critical reads clearly stale. Retries are idempotent, so healing the link does not double-apply work.",
    badOutcome: "Both sides accept conflicting writes or the team waits for TCP to fix an outage that outlasts client deadlines. Money and inventory diverge without a safe resolution path.",
  },
  {
    id: "cache-outage",
    title: "Cache cluster goes offline",
    alerts: ["cache connection errors 100%", "database CPU 47% → 96%", "API p95 180ms → 4.2s", "database active connections at pool limit"],
    brief: "The shared cache cluster became unavailable during a flash sale. Every request is now missing the cache and hitting the database at once.",
    instruction: "Choose the moves you would make to survive the next 20 minutes. Select 3–5.",
    options: [
      { id: "coalesce", label: "Add request coalescing (single-flight) for hot keys and rate-limit DB-heavy endpoints", description: "Stop thousands of concurrent misses rebuilding the same value.", weight: 3, feedback: "Correct. Single-flight lets one request recompute a key while others wait or use stale data, preventing a cache stampede from exhausting the database." },
      { id: "stale", label: "Serve stale-if-error data where the product can tolerate it", description: "Keep read-heavy pages available with slightly old data.", weight: 2, feedback: "Reasonable for catalogue or content pages. Never use stale data for prices at checkout, balances, or inventory commitments." },
      { id: "shed", label: "Shed non-critical traffic and degrade gracefully (recommendations, personalised modules)", description: "Protect checkout and login with the capacity you have.", weight: 2, feedback: "Correct. Graceful degradation preserves core journeys by turning off expensive optional features." },
      { id: "rewarm", label: "Rewarm critical keys gradually before restoring full traffic after the cache returns", description: "Avoid a second stampede when the cluster comes back cold.", weight: 2, feedback: "Correct. A cold cache returning to full traffic can stampede instantly. Warm the hottest keys, ramp traffic, and add jitter to TTLs." },
      { id: "retry-cache", label: "Retry each cache command three times immediately before falling back to the database", description: "The cache might recover on the next attempt.", weight: -3, feedback: "Harmful. It adds latency to every request and multiplies load on a failing cluster. Fail fast on cache errors, then apply coalescing and database protection." },
      { id: "raw-db", label: "Send all fallback traffic straight to the primary database with no limits", description: "The database is the source of truth, so it can absorb the requests.", weight: -3, feedback: "Harmful. A cache outage can multiply database load by an order of magnitude. Without coalescing, rate limits, or shedding, the database becomes the next outage." },
      { id: "ttl-change", label: "Immediately set every TTL to one hour during the incident", description: "Longer TTLs mean fewer misses.", weight: -1, feedback: "Not a fix right now, and risky for freshness-sensitive keys. It may help later for selected static keys, but it does nothing for a cold cache or data that must stay fresh." },
    ],
    min: 3,
    max: 5,
    prompt: "cache outage · protect the database from a stampede while preserving core journeys",
    goodOutcome: "The cache is still down, but single-flight and load shedding keep the database below saturation. Core reads and checkout remain available; stale content is clearly bounded. You have a controlled rewarm plan.",
    badOutcome: "Blind fallback and cache retries multiply database traffic. Connections saturate, p95 explodes, and the cache outage becomes a full platform outage.",
  },
  {
    id: "queue-backlog",
    title: "Notification queue backlog",
    alerts: ["queue depth 1.2M ↑", "oldest message age 47 min ↑", "SMS provider 429 rate-limit errors ↑", "DLQ depth 18k ↑"],
    brief: "A marketing send and a retry loop caused the notification queue to grow to 1.2 million messages. The SMS provider is rate-limiting you, and 18,000 messages keep failing.",
    instruction: "Choose the moves you would make to recover safely. Select 3–5.",
    options: [
      { id: "workers", label: "Add consumer capacity while respecting downstream provider rate limits", description: "Drain faster, but do not turn a backlog into a provider ban.", weight: 2, feedback: "Sound, within limits. More consumers help only up to the downstream rate limit. Use provider-aware pacing, not unconstrained autoscaling." },
      { id: "priority", label: "Separate priority queues so transactional messages (password resets, receipts) overtake bulk marketing", description: "Protect time-sensitive notifications from bulk traffic.", weight: 3, feedback: "Correct. Priority queues or separate topics for transactional and bulk messages prevent a marketing spike from delaying password resets and payment receipts." },
      { id: "backpressure", label: "Apply backpressure to producers and throttle or pause the bulk campaign", description: "Stop making the backlog worse while consumers catch up.", weight: 3, feedback: "Correct. Backpressure and pausing the low-priority producer reduce inflow immediately. Adding consumers alone cannot fix an inflow that exceeds sustainable capacity." },
      { id: "dlq", label: "Route poison messages to a DLQ after bounded, jittered retries and inspect them separately", description: "Stop poison messages from consuming consumer capacity forever.", weight: 2, feedback: "Correct. Bounded retry with backoff and jitter, then a DLQ, keeps failures from looping. Inspect and replay deliberately after fixing the cause." },
      { id: "batch", label: "Batch sends where the provider API supports it and trim per-message overhead", description: "Increase effective consumer throughput and reduce API calls.", weight: 2, feedback: "Good. Batching and efficient templates improve throughput, provided each message remains idempotent and the provider's batch limits are respected." },
      { id: "autoscale", label: "Autoscale consumers aggressively with no knowledge of the provider's rate limit", description: "More workers always means faster draining.", weight: -3, feedback: "Harmful. Unconstrained consumers trigger more 429 responses, amplify retries, and can get your account throttled or suspended. Scale to the downstream limit, not past it." },
      { id: "purge", label: "Purge the queue to bring the depth metric back to zero", description: "The backlog is mostly marketing; start fresh.", weight: -3, feedback: "Harmful. Purging deletes transactional messages too and hides the problem without fixing it. Explicitly expire or pause only the bulk campaign if the business approves." },
      { id: "infinite", label: "Allow infinite retries for every failing message", description: "No notification should ever be dropped.", weight: -2, feedback: "Harmful. Poison messages consume capacity forever and the DLQ never receives them. Bound attempts and retry with backoff; alert on repeated failure." },
    ],
    min: 3,
    max: 5,
    prompt: "queue backlog · protect transactional messages and stop amplifying inflow",
    goodOutcome: "Bulk traffic is paused or slowed, transactional messages jump the queue, and consumers run at the provider's sustainable rate. Poison messages land in the DLQ for inspection. The backlog drains predictably.",
    badOutcome: "Inflow still exceeds sustainable capacity, or aggressive consumers amplify provider 429s. Transactional notifications stay stuck behind marketing traffic, and poison messages loop forever.",
  },
];

export default function FailureLab({ preset, simulationId, embedded = false }: { preset?: string; simulationId: string; embedded?: boolean }) {
  const [incidentId, setIncidentId] = useState(INCIDENTS.some((i) => i.id === preset) ? preset! : "slow-dependency");
  const incident = INCIDENTS.find((i) => i.id === incidentId)!;
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState<boolean | null>(null);

  const evaluation = useMemo(() => {
    const positiveTotal = incident.options.reduce((sum, o) => sum + Math.max(0, o.weight), 0);
    let earned = 0;
    let penalty = 0;
    for (const option of incident.options) {
      if (!selected.has(option.id)) continue;
      if (option.weight > 0) earned += option.weight;
      else if (option.weight < 0) penalty += Math.abs(option.weight);
    }
    const score = Math.max(0, Math.min(100, Math.round(positiveTotal ? ((earned - penalty * 0.8) / positiveTotal) * 100 : 0)));
    return { score, passed: score >= 70 && selected.size >= incident.min && selected.size <= incident.max };
  }, [incident, selected]);

  function chooseIncident(id: string) {
    setIncidentId(id);
    setSelected(new Set());
    setSubmitted(false);
    setSaved(null);
  }

  function toggle(id: string) {
    if (submitted) return;
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else if (next.size < incident.max) next.add(id);
      return next;
    });
  }

  async function run() {
    if (selected.size < incident.min) return;
    setSubmitted(true);
    setSaving(true);
    const ok = await recordLabAttempt({
      simulationId,
      score: evaluation.score,
      passed: evaluation.passed,
      summary: `Failure simulation (${incident.title}): ${evaluation.score}% — ${evaluation.passed ? "contained" : "not contained"}`,
      result: { incidentId, selected: [...selected], score: evaluation.score, passed: evaluation.passed },
    });
    setSaved(ok);
    setSaving(false);
  }

  return (
    <div className="stack stack-4">
      {!embedded ? (
        <div>
          <span className="eyebrow">Failure simulator</span>
          <h2 style={{ marginTop: 8 }}>The incident is live. Decide what to do.</h2>
          <p className="muted small" style={{ marginTop: 6 }}>Pick the mitigation plan you would actually run under pressure. The simulation scores whether your choices contain the failure without creating a second one.</p>
        </div>
      ) : null}

      <div className="tabs" role="tablist" aria-label="Failure scenarios">
        {INCIDENTS.map((item) => (
          <button key={item.id} type="button" role="tab" aria-selected={item.id === incidentId} className={`tab ${item.id === incidentId ? "active" : ""}`} onClick={() => chooseIncident(item.id)}>
            <ShieldAlert size={14} aria-hidden="true" /> {item.title}
          </button>
        ))}
      </div>

      <div className="card blueprint" style={{ padding: 16 }}>
        <div className="row row-between row-wrap" style={{ marginBottom: 10 }}>
          <span className="mono tiny" style={{ color: "var(--lime)", letterSpacing: "0.1em" }}>● INCIDENT CONSOLE / {incident.id}</span>
          <span className="pill pill-dark">live simulation</span>
        </div>
        <div className="grid grid-2" style={{ gap: 8, marginBottom: 12 }}>
          {incident.alerts.map((alert) => <div key={alert} className="mono" style={{ fontSize: "0.72rem", color: "#ffd43b", padding: "6px 9px", borderRadius: 7, background: "rgba(255,255,255,.05)", border: "1px solid rgba(255,255,255,.08)" }}>{alert}</div>)}
        </div>
        <p style={{ color: "#c9d7e3", fontSize: "0.88rem", lineHeight: 1.6 }}>{incident.brief}</p>
      </div>

      <div className="row row-between row-wrap">
        <p className="small strong">{incident.instruction}</p>
        <span className="pill pill-outline">{selected.size} / {incident.max} selected · minimum {incident.min}</span>
      </div>

      <div className="stack stack-3" role="group" aria-label="Mitigation options">
        {incident.options.map((option) => {
          const isSelected = selected.has(option.id);
          const tone = option.weight > 0 ? "good" : option.weight < 0 ? "bad" : "";
          return (
            <div key={option.id} className="stack stack-2">
              <button
                type="button"
                className={`answer-option multi ${isSelected ? "selected" : ""} ${submitted ? (isSelected ? (tone === "bad" ? "incorrect" : "correct") : "") : ""}`}
                aria-pressed={isSelected}
                disabled={submitted}
                onClick={() => toggle(option.id)}
              >
                <span className="marker" aria-hidden="true">{isSelected ? <Check size={13} /> : null}</span>
                <span className="grow">
                  <span className="strong" style={{ display: "block" }}>{option.label}</span>
                  <span className="small muted" style={{ display: "block", marginTop: 2 }}>{option.description}</span>
                </span>
                {submitted ? <span className={`pill ${isSelected ? (tone === "bad" ? "pill-bad" : "pill-good") : option.weight > 0 ? "pill-warn" : "pill-outline"}`}>{isSelected ? (tone === "bad" ? "Harmful" : "Selected") : option.weight > 0 ? "Missed option" : "Not selected"}</span> : null}
              </button>
              {submitted ? <div className={`option-feedback ${isSelected ? (tone === "bad" ? "bad" : "good") : ""}`} style={{ marginLeft: 36 }}>{option.feedback}</div> : null}
            </div>
          );
        })}
      </div>

      {submitted ? (
        <div className={`feedback-panel ${evaluation.passed ? "good" : "bad"}`} role="status">
          <div className="feedback-head">
            {evaluation.passed ? <CircleCheck size={18} aria-hidden="true" /> : <CircleAlert size={18} aria-hidden="true" />}
            {evaluation.passed ? `Failure contained — ${evaluation.score}%` : `Incident still escalating — ${evaluation.score}%`}
            <span className="mono tiny" style={{ marginLeft: "auto" }}>containment threshold 70%</span>
          </div>
          <div className="feedback-body">
            <p><b>Likely outcome:</b> {evaluation.passed ? incident.goodOutcome : incident.badOutcome}</p>
            <p className="small muted">This is a reasoning exercise, not a precise prediction of production. Your selections earn credit for controls that address this failure mode and lose credit for moves that amplify it or ignore a critical constraint.</p>
            <p className="tiny muted">{saving ? "Recording attempt…" : saved === false ? "Could not record attempt." : saved ? "Attempt recorded in lab history." : ""}</p>
          </div>
        </div>
      ) : null}

      <div className="row row-wrap">
        {!submitted ? (
          <button className="btn btn-primary btn-lg" type="button" onClick={run} disabled={selected.size < incident.min || selected.size > incident.max}>
            Run incident response <ShieldAlert size={17} aria-hidden="true" />
          </button>
        ) : (
          <button className="btn btn-outline" type="button" onClick={() => { setSelected(new Set()); setSubmitted(false); setSaved(null); }}><RotateCcw size={15} aria-hidden="true" /> Try another response</button>
        )}
        {!submitted && selected.size < incident.min ? <span className="small muted">Choose at least {incident.min} moves.</span> : null}
      </div>
    </div>
  );
}
