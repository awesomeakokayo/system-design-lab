"use client";

import { useMemo, useRef, useState } from "react";
import { Check, CircleAlert, CircleCheck, Link2, Plus, RotateCcw, Trash2, X } from "lucide-react";
import { recordLabAttempt } from "@/lib/client";

type NodeKind = "client" | "cdn" | "lb" | "gateway" | "app" | "cache" | "db_primary" | "db_replica" | "queue" | "worker" | "object_storage" | "external_api";

type ArchNode = { id: string; kind: NodeKind; x: number; y: number };
type ArchEdge = { id: string; from: string; to: string; label: string };

const NODE_TYPES: { kind: NodeKind; label: string; abbr: string; hint: string }[] = [
  { kind: "client", label: "Client", abbr: "CL", hint: "Browser or mobile app" },
  { kind: "cdn", label: "CDN", abbr: "CDN", hint: "Edge cache for static content" },
  { kind: "lb", label: "Load balancer", abbr: "LB", hint: "Distributes traffic across servers" },
  { kind: "gateway", label: "API gateway", abbr: "GW", hint: "Routing, auth, rate limits" },
  { kind: "app", label: "App server", abbr: "APP", hint: "Stateless application process" },
  { kind: "cache", label: "Cache", abbr: "CA", hint: "Low-latency shared cache" },
  { kind: "db_primary", label: "Primary DB", abbr: "DB", hint: "Authoritative transactional store" },
  { kind: "db_replica", label: "Read replica", abbr: "RR", hint: "Asynchronous read copy" },
  { kind: "queue", label: "Message queue", abbr: "MQ", hint: "Durable asynchronous buffer" },
  { kind: "worker", label: "Worker", abbr: "WK", hint: "Consumes work in the background" },
  { kind: "object_storage", label: "Object storage", abbr: "S3", hint: "Blobs, images, exports" },
  { kind: "external_api", label: "External API", abbr: "API", hint: "Third-party payment or email service" },
];

const NODE_MAP = Object.fromEntries(NODE_TYPES.map((node) => [node.kind, node]));
const EDGE_LABELS = ["HTTPS", "SQL read/write", "read query", "cache get/set", "async events", "object read/write", "API call"];

type CheckResult = { label: string; met: boolean; weight: number; why: string };
type Evaluation = { score: number; passed: boolean; checks: CheckResult[]; summary: string };

type Starter = { nodes: Omit<ArchNode, "id">[]; edges: [number, number, string][] };

type Challenge = {
  id: string;
  title: string;
  brief: string;
  goal: string;
  passScore: number;
  starter: Starter;
  evaluate: (nodes: ArchNode[], edges: ArchEdge[]) => Evaluation;
};

function labels(nodes: ArchNode[]) {
  return nodes.map((node) => NODE_MAP[node.kind].label.toLowerCase());
}

function pathExists(nodes: ArchNode[], edges: ArchEdge[], fromKind: NodeKind, toKind: NodeKind): boolean {
  const starts = nodes.filter((n) => n.kind === fromKind).map((n) => n.id);
  const targets = new Set(nodes.filter((n) => n.kind === toKind).map((n) => n.id));
  const adjacency = new Map<string, string[]>();
  for (const edge of edges) {
    if (!adjacency.has(edge.from)) adjacency.set(edge.from, []);
    adjacency.get(edge.from)!.push(edge.to);
  }
  const queue = [...starts];
  const seen = new Set(queue);
  while (queue.length) {
    const current = queue.shift()!;
    if (targets.has(current)) return true;
    for (const next of adjacency.get(current) ?? []) {
      if (!seen.has(next)) {
        seen.add(next);
        queue.push(next);
      }
    }
  }
  return false;
}

function result(checks: CheckResult[], passScore: number, summary: string): Evaluation {
  const total = checks.reduce((sum, c) => sum + c.weight, 0);
  const earned = checks.reduce((sum, c) => sum + (c.met ? c.weight : 0), 0);
  const score = total > 0 ? Math.round((earned / total) * 100) : 0;
  return { score, passed: score >= passScore, checks, summary };
}

const CHALLENGES: Challenge[] = [
  {
    id: "basics",
    title: "Build a basic three-tier web architecture",
    brief: "A small team is launching a read-mostly product catalogue. They need a browser client, an application server, and a durable database. Start from the client and app server, add what is missing, and connect the request path.",
    goal: "Client can reach an app server, and the app server can reach a database.",
    passScore: 100,
    starter: {
      nodes: [{ kind: "client", x: 120, y: 220 }, { kind: "app", x: 390, y: 220 }],
      edges: [[0, 1, "HTTPS"]],
    },
    evaluate: (nodes, edges) => result([
      { label: "A client exists", met: nodes.some((n) => n.kind === "client"), weight: 20, why: "Every request path in this exercise starts at the client." },
      { label: "An application server exists", met: nodes.some((n) => n.kind === "app"), weight: 20, why: "Business logic and API handling live in the app tier." },
      { label: "A database exists", met: nodes.some((n) => n.kind === "db_primary" || n.kind === "db_replica"), weight: 20, why: "Durable state needs a database; the starter architecture has none." },
      { label: "Client has a path to the app server", met: pathExists(nodes, edges, "client", "app"), weight: 20, why: "Connect the client to the app server, directly or through a load balancer or gateway." },
      { label: "App server has a path to the database", met: pathExists(nodes, edges, "app", "db_primary") || pathExists(nodes, edges, "app", "db_replica"), weight: 20, why: "An unconnected database cannot serve the application." },
    ], 100, "Three tiers only count when the request path actually connects them."),
  },
  {
    id: "read-heavy",
    title: "Relieve a read-heavy catalogue",
    brief: "Traffic is growing and almost every request reads product data. The primary database is approaching its read limit. Extend the baseline architecture so read traffic can be served without sending every request to the primary. Keep the web tier healthy and consider both caching and read replicas.",
    goal: "Preserve the baseline path, then add read-offloading components connected into the request path.",
    passScore: 75,
    starter: {
      nodes: [{ kind: "client", x: 90, y: 220 }, { kind: "lb", x: 250, y: 220 }, { kind: "app", x: 420, y: 220 }, { kind: "db_primary", x: 610, y: 220 }],
      edges: [[0, 1, "HTTPS"], [1, 2, "HTTPS"], [2, 3, "SQL read/write"]],
    },
    evaluate: (nodes, edges) => {
      const cachePath = pathExists(nodes, edges, "app", "cache");
      const replicaPath = pathExists(nodes, edges, "app", "db_replica");
      return result([
        { label: "Client reaches the app tier through a load balancer or gateway", met: pathExists(nodes, edges, "client", "app") && (nodes.some((n) => n.kind === "lb") || nodes.some((n) => n.kind === "gateway")), weight: 10, why: "Keep the baseline entry path; a load balancer or gateway distributes traffic and gives you a place for health checks." },
        { label: "Application server exists", met: nodes.some((n) => n.kind === "app"), weight: 10, why: "The app tier serves requests and decides when to use the cache or a replica." },
        { label: "Primary database exists", met: nodes.some((n) => n.kind === "db_primary"), weight: 10, why: "Writes still need an authoritative primary." },
        { label: "Application has a path to the primary database", met: pathExists(nodes, edges, "app", "db_primary"), weight: 10, why: "Writes and cache misses still need the primary or a path to it." },
        { label: "Application has a path to a cache", met: cachePath, weight: 20, why: "A cache absorbs repeated reads. Add a Cache node and connect it from the app tier with cache get/set." },
        { label: "Application has a path to a read replica", met: replicaPath, weight: 20, why: "A read replica offloads read queries, though replication lag must be handled. Connect a Read replica from the app tier." },
        { label: "A CDN is in front of the client for cacheable content", met: nodes.some((n) => n.kind === "cdn") && pathExists(nodes, edges, "client", "cdn"), weight: 10, why: "A CDN can keep static assets and cacheable pages away from the origin entirely." },
        { label: "Both cache and read replica are on the app's path", met: cachePath && replicaPath, weight: 10, why: "Used together, the cache absorbs hot reads and the replica serves cache misses without loading the primary." },
      ], 75, "Caching and read replicas solve different parts of the read problem; the strongest answer uses both deliberately.");
    },
  },
  {
    id: "async-orders",
    title: "Move order side effects off the request path",
    brief: "Checkout is fast until downstream tasks run: sending confirmation email, generating an invoice, and syncing the warehouse all happen inside the HTTP request. Extend the baseline so the API acknowledges the order after committing it and background workers handle the follow-up work. One worker may fail and retry, so plan for duplicate-safe processing.",
    goal: "Keep the baseline synchronous path to the database, then add a queue and worker pipeline that completes the async work.",
    passScore: 90,
    starter: {
      nodes: [{ kind: "client", x: 90, y: 220 }, { kind: "lb", x: 250, y: 220 }, { kind: "app", x: 420, y: 220 }, { kind: "db_primary", x: 610, y: 220 }],
      edges: [[0, 1, "HTTPS"], [1, 2, "HTTPS"], [2, 3, "SQL read/write"]],
    },
    evaluate: (nodes, edges) => result([
      { label: "Client reaches the application", met: pathExists(nodes, edges, "client", "app"), weight: 10, why: "The synchronous request path must still work." },
      { label: "Application server exists", met: nodes.some((n) => n.kind === "app"), weight: 10, why: "The API commits the order and enqueues the event." },
      { label: "Primary database exists and is reachable from the app", met: nodes.some((n) => n.kind === "db_primary") && pathExists(nodes, edges, "app", "db_primary"), weight: 20, why: "Commit the order to durable storage before acknowledging the customer." },
      { label: "App has a path to a message queue", met: pathExists(nodes, edges, "app", "queue"), weight: 20, why: "Add a Message queue and connect it from the app tier so the request can return without waiting for side effects." },
      { label: "Worker is connected downstream of the queue", met: pathExists(nodes, edges, "queue", "worker"), weight: 20, why: "Add a Worker and connect it from the queue. An unconnected queue never gets drained." },
      { label: "Worker can reach the database or an external API", met: pathExists(nodes, edges, "worker", "db_primary") || pathExists(nodes, edges, "worker", "external_api"), weight: 20, why: "The worker needs somewhere to write results or send email. Connect it to the database or an external API." },
    ], 90, "A queue only decouples work when a consumer is connected and can complete the side effect idempotently."),
  },
];

function cloneStarter(starter: Starter): { nodes: ArchNode[]; edges: ArchEdge[] } {
  const nodes = starter.nodes.map((node, index) => ({ ...node, id: `n${index + 1}-${node.kind}` }));
  const edges = starter.edges.map(([from, to, label], index) => ({ id: `e${index + 1}`, from: nodes[from].id, to: nodes[to].id, label }));
  return { nodes, edges };
}

export default function ArchitectureBuilder({ preset, simulationId, embedded = false }: { preset?: string; simulationId: string; embedded?: boolean }) {
  const [challengeId, setChallengeId] = useState<string>(CHALLENGES.some((c) => c.id === preset) ? preset! : "basics");
  const challenge = CHALLENGES.find((c) => c.id === challengeId)!;
  const initial = useMemo(() => cloneStarter(challenge.starter), [challenge]);
  const [nodes, setNodes] = useState<ArchNode[]>(initial.nodes);
  const [edges, setEdges] = useState<ArchEdge[]>(initial.edges);
  const [selected, setSelected] = useState<string | null>(null);
  const [connectFrom, setConnectFrom] = useState<string | null>(null);
  const [edgeLabel, setEdgeLabel] = useState(EDGE_LABELS[0]);
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  const [saved, setSaved] = useState<boolean | null>(null);
  const [saving, setSaving] = useState(false);
  const counter = useRef(100);
  const drag = useRef<{ id: string; startX: number; startY: number; nodeX: number; nodeY: number; moved: boolean } | null>(null);

  function loadChallenge(id: string) {
    const next = CHALLENGES.find((c) => c.id === id)!;
    const data = cloneStarter(next.starter);
    setChallengeId(id);
    setNodes(data.nodes);
    setEdges(data.edges);
    setSelected(null);
    setConnectFrom(null);
    setEvaluation(null);
    setSaved(null);
  }

  function addNode(kind: NodeKind) {
    counter.current += 1;
    const count = nodes.length;
    const x = 90 + ((count % 4) * 180);
    const y = 80 + (Math.floor(count / 4) % 3) * 135;
    const node: ArchNode = { id: `n${counter.current}-${kind}`, kind, x: Math.min(660, x), y: Math.min(390, y) };
    setNodes((current) => [...current, node]);
    setSelected(node.id);
    setEvaluation(null);
  }

  function connectTo(targetId: string) {
    if (!connectFrom) return;
    if (connectFrom === targetId) {
      setConnectFrom(null);
      return;
    }
    setEdges((current) => {
      if (current.some((e) => e.from === connectFrom && e.to === targetId)) return current;
      counter.current += 1;
      return [...current, { id: `e${counter.current}`, from: connectFrom, to: targetId, label: edgeLabel }];
    });
    setConnectFrom(null);
    setEvaluation(null);
  }

  function handleNodeClick(id: string) {
    if (connectFrom) connectTo(id);
    else setSelected(id);
  }

  function removeSelected() {
    if (!selected) return;
    setNodes((current) => current.filter((n) => n.id !== selected));
    setEdges((current) => current.filter((e) => e.from !== selected && e.to !== selected));
    setSelected(null);
    setConnectFrom(null);
    setEvaluation(null);
  }

  function removeEdge(id: string) {
    setEdges((current) => current.filter((e) => e.id !== id));
    setEvaluation(null);
  }

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>, node: ArchNode) {
    // In connect mode, remember the press without dragging so pointer-up completes the link.
    drag.current = { id: node.id, startX: event.clientX, startY: event.clientY, nodeX: node.x, nodeY: node.y, moved: false };
    if (connectFrom) return;
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const state = drag.current;
    if (!state) return;
    const dx = event.clientX - state.startX;
    const dy = event.clientY - state.startY;
    if (Math.abs(dx) + Math.abs(dy) > 4) state.moved = true;
    if (!state.moved) return;
    const x = Math.max(72, Math.min(688, state.nodeX + dx));
    const y = Math.max(34, Math.min(426, state.nodeY + dy));
    setNodes((current) => current.map((n) => (n.id === state.id ? { ...n, x, y } : n)));
    setEvaluation(null);
  }

  function onPointerUp(event: React.PointerEvent<HTMLDivElement>, node: ArchNode) {
    const state = drag.current;
    drag.current = null;
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      // ignore
    }
    if (state && !state.moved) handleNodeClick(node.id);
  }

  async function evaluateDesign() {
    const next = challenge.evaluate(nodes, edges);
    setEvaluation(next);
    setSaving(true);
    const ok = await recordLabAttempt({
      simulationId,
      score: next.score,
      passed: next.passed,
      summary: `${challenge.title}: ${next.score}% (${next.passed ? "passed" : "not yet"})`,
      result: {
        challengeId,
        score: next.score,
        passed: next.passed,
        nodes: nodes.map((n) => n.kind),
        edges: edges.map((e) => ({ from: nodes.find((n) => n.id === e.from)?.kind, to: nodes.find((n) => n.id === e.to)?.kind, label: e.label })),
        checks: next.checks,
      },
    });
    setSaved(ok);
    setSaving(false);
  }

  const selectedNode = nodes.find((n) => n.id === selected) ?? null;
  const fromNode = nodes.find((n) => n.id === connectFrom) ?? null;

  return (
    <div className="stack stack-4">
      {!embedded ? (
        <div>
          <span className="eyebrow">Architecture builder</span>
          <h2 style={{ marginTop: 8 }}>Design the system, then defend it against the rubric.</h2>
          <p className="muted small" style={{ marginTop: 6 }}>Add components from the palette, connect them with meaningful labels, and evaluate. Drag nodes to arrange the diagram; use the connect workflow for precise links.</p>
        </div>
      ) : null}

      <div className="tabs" role="tablist" aria-label="Architecture challenges">
        {CHALLENGES.map((item) => (
          <button key={item.id} type="button" role="tab" aria-selected={item.id === challengeId} className={`tab ${item.id === challengeId ? "active" : ""}`} onClick={() => loadChallenge(item.id)}>
            {item.id === "basics" ? "Basics" : item.id === "read-heavy" ? "Read-heavy catalogue" : "Async orders"}
          </button>
        ))}
      </div>

      <div className="callout info">
        <CircleAlert size={17} aria-hidden="true" />
        <div><b>{challenge.title}.</b> {challenge.brief} <span className="muted">Goal: {challenge.goal}</span></div>
      </div>

      <div className="arch-layout">
        <div className="arch-palette" aria-label="Component palette">
          <span className="mono tiny muted" style={{ letterSpacing: "0.08em", textTransform: "uppercase", padding: "0 2px 3px" }}>Add component</span>
          {NODE_TYPES.map((type) => (
            <button key={type.kind} type="button" onClick={() => addNode(type.kind)} title={type.hint}>
              <span className="avatar" style={{ width: 26, height: 26, borderRadius: 7, fontSize: "0.6rem", background: "var(--surface-3)", color: "var(--ink-2)" }} aria-hidden="true">{type.abbr}</span>
              <span className="grow">{type.label}</span>
              <Plus size={13} aria-hidden="true" />
            </button>
          ))}
        </div>

        <div className="stack stack-3" style={{ minWidth: 0 }}>
          <div className="arch-canvas-wrap">
            <div className="arch-toolbar">
              <label className="row" style={{ gap: 6, fontSize: "0.78rem" }}>
                <span className="muted">Link label</span>
                <select className="select input-sm" style={{ width: 150 }} value={edgeLabel} onChange={(event) => setEdgeLabel(event.target.value)} aria-label="Label for the next connection">
                  {EDGE_LABELS.map((label) => <option key={label}>{label}</option>)}
                </select>
              </label>
              {connectFrom ? (
                <>
                  <span className="pill pill-teal"><Link2 size={12} aria-hidden="true" /> Click a target node to connect from {fromNode ? NODE_MAP[fromNode.kind].label : "node"}</span>
                  <button className="btn btn-ghost btn-sm" type="button" onClick={() => setConnectFrom(null)}>Cancel</button>
                </>
              ) : (
                <button className="btn btn-outline btn-sm" type="button" disabled={!selectedNode} onClick={() => selectedNode && setConnectFrom(selectedNode.id)}>
                  <Link2 size={14} aria-hidden="true" /> Connect from selected
                </button>
              )}
              <span className="grow" />
              <button className="btn btn-ghost btn-sm" type="button" onClick={() => loadChallenge(challengeId)}><RotateCcw size={14} aria-hidden="true" /> Reset</button>
            </div>
            <div style={{ overflowX: "auto" }}>
              <div className="arch-canvas" style={{ width: 760, height: 460 }} role="application" aria-label={`Architecture canvas with ${nodes.length} components and ${edges.length} connections`}>
                <svg width={760} height={460} style={{ position: "absolute", inset: 0, pointerEvents: "none" }} aria-hidden="true">
                  <defs>
                    <marker id="arch-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                      <path d="M 0 0 L 10 5 L 0 10 z" fill="#7f95a8" />
                    </marker>
                  </defs>
                  {edges.map((edge) => {
                    const from = nodes.find((n) => n.id === edge.from);
                    const to = nodes.find((n) => n.id === edge.to);
                    if (!from || !to) return null;
                    return <line key={edge.id} x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke="#7f95a8" strokeWidth={1.8} markerEnd="url(#arch-arrow)" strokeDasharray={edge.label === "async events" ? "6 4" : undefined} />;
                  })}
                </svg>
                {edges.map((edge) => {
                  const from = nodes.find((n) => n.id === edge.from);
                  const to = nodes.find((n) => n.id === edge.to);
                  if (!from || !to) return null;
                  return (
                    <span key={`label-${edge.id}`} className="arch-edge-label" style={{ left: (from.x + to.x) / 2, top: (from.y + to.y) / 2 }} title={`${edge.label} — click to remove`}>
                      <button type="button" style={{ border: 0, background: "none", padding: 0, font: "inherit", color: "inherit", cursor: "pointer" }} onClick={(event) => { event.stopPropagation(); removeEdge(edge.id); }} aria-label={`Remove connection ${NODE_MAP[from.kind].label} to ${NODE_MAP[to.kind].label}: ${edge.label}`}>
                        {edge.label} ×
                      </button>
                    </span>
                  );
                })}
                {nodes.map((node) => {
                  const type = NODE_MAP[node.kind];
                  return (
                    <div
                      key={node.id}
                      className={`arch-node ${selected === node.id ? "selected" : ""} ${connectFrom === node.id ? "connect-source" : ""}`}
                      style={{ left: node.x, top: node.y, transform: "translate(-50%, -50%)" }}
                      onPointerDown={(event) => onPointerDown(event, node)}
                      onPointerMove={onPointerMove}
                      onPointerUp={(event) => onPointerUp(event, node)}
                      role="button"
                      tabIndex={0}
                      aria-label={`${type.label}${connectFrom ? " — activate to connect" : ""}`}
                      aria-pressed={selected === node.id}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          handleNodeClick(node.id);
                        }
                      }}
                    >
                      <span className="icon" aria-hidden="true" style={{ fontFamily: "var(--font-mono)", fontSize: "0.54rem", fontWeight: 700 }}>{type.abbr}</span>
                      <span><span className="kind">component</span><b style={{ fontSize: "0.76rem", display: "block", lineHeight: 1.2 }}>{type.label}</b></span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {selectedNode ? (
            <div className="card card-soft row row-between row-wrap" style={{ padding: "11px 14px" }}>
              <div className="row row-wrap">
                <span className="pill pill-teal">Selected: {NODE_MAP[selectedNode.kind].label}</span>
                <span className="small muted">{NODE_MAP[selectedNode.kind].hint}</span>
              </div>
              <div className="row">
                <button className="btn btn-outline btn-sm" type="button" onClick={() => setConnectFrom(selectedNode.id)}><Link2 size={14} aria-hidden="true" /> Connect from this node</button>
                <button className="btn btn-danger btn-sm" type="button" onClick={removeSelected}><Trash2 size={14} aria-hidden="true" /> Remove</button>
              </div>
            </div>
          ) : (
            <p className="tiny muted">Select a node to connect or remove it. To create a connection: select the source, choose a link label, click “Connect from selected”, then activate the target node. Click a connection label to remove it.</p>
          )}

          <details className="card card-soft" style={{ padding: "11px 14px" }}>
            <summary style={{ cursor: "pointer", fontWeight: 700, fontSize: "0.82rem" }}>Text version of this diagram ({nodes.length} components, {edges.length} connections)</summary>
            <div className="stack stack-2" style={{ marginTop: 10 }}>
              <p className="small"><b>Components:</b> {nodes.length ? labels(nodes).join(", ") : "none"}</p>
              <ul className="small muted" style={{ margin: 0, paddingLeft: 18 }}>
                {edges.map((edge) => {
                  const from = nodes.find((n) => n.id === edge.from);
                  const to = nodes.find((n) => n.id === edge.to);
                  return from && to ? <li key={edge.id}>{NODE_MAP[from.kind].label} → {NODE_MAP[to.kind].label} ({edge.label})</li> : null;
                })}
              </ul>
            </div>
          </details>

          <div className="row row-wrap">
            <button className="btn btn-primary btn-lg" type="button" onClick={evaluateDesign} disabled={saving || nodes.length === 0}>
              {saving ? "Evaluating…" : "Evaluate my architecture"} <Check size={17} aria-hidden="true" />
            </button>
            {saved === true ? <span className="pill pill-good">Attempt saved</span> : saved === false ? <span className="pill pill-bad">Could not save attempt</span> : null}
          </div>
        </div>
      </div>

      {evaluation ? (
        <div className={`feedback-panel ${evaluation.passed ? "good" : "bad"}`} role="status">
          <div className="feedback-head">
            {evaluation.passed ? <CircleCheck size={18} aria-hidden="true" /> : <CircleAlert size={18} aria-hidden="true" />}
            {evaluation.passed ? `Architecture passes this rubric — ${evaluation.score}%` : `Not passing yet — ${evaluation.score}%`}
            <span className="mono tiny" style={{ marginLeft: "auto" }}>pass mark {challenge.passScore}%</span>
          </div>
          <div className="feedback-body">
            <p>{evaluation.summary} {evaluation.passed ? "A pass here is not the only valid design: it confirms the rubric's required relationships are present, not that every production concern is solved." : "Use the unmet checks as hints. Add the missing components, connect them in the right direction, and evaluate again."}</p>
            <div className="stack stack-2">
              {evaluation.checks.map((check) => (
                <div key={check.label} className="row row-start" style={{ gap: 9, fontSize: "0.86rem" }}>
                  {check.met ? <CircleCheck size={16} style={{ color: "var(--green)", flexShrink: 0, marginTop: 3 }} aria-hidden="true" /> : <X size={16} style={{ color: "var(--red)", flexShrink: 0, marginTop: 3 }} aria-hidden="true" />}
                  <div><b>{check.label}</b> <span className="mono tiny muted">({check.weight} pts)</span><div className="small muted">{check.met ? "Satisfied. " : "Missing. "}{check.why}</div></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
