import type { Module } from "./types";

export const WEEKS = [
  {
    number: 1,
    title: "Thinking like a system design engineer",
    shortTitle: "Foundations",
    goal: "Frame ambiguous problems, separate requirements from solutions, estimate scale, and reason about networks and APIs.",
    outcome: "Turn a product brief into requirements, assumptions, and a defensible high-level design.",
  },
  {
    number: 2,
    title: "Databases, storage and caching",
    shortTitle: "Data",
    goal: "Choose storage from access patterns, model data, read query plans, protect concurrent writes, and use caches deliberately.",
    outcome: "Select and defend a data layer, then find and fix its performance and consistency risks.",
  },
  {
    number: 3,
    title: "Scalability and distributed systems",
    shortTitle: "Scale & failure",
    goal: "Scale beyond one process and one database while reasoning honestly about partial failure, replication, queues, and recovery.",
    outcome: "Explain how a design behaves when traffic spikes, nodes fail, or the network splits.",
  },
  {
    number: 4,
    title: "Production engineering",
    shortTitle: "Production",
    goal: "Operate systems with evidence: observability, service-level objectives, security boundaries, safe delivery, and explicit trade-offs.",
    outcome: "Run a design review covering detection, reliability targets, abuse resistance, rollout, and cost.",
  },
  {
    number: 5,
    title: "AI application system design",
    shortTitle: "AI systems",
    goal: "Engineer around tokens, context limits, metered cost, retrieval quality, tool-using agents, and continuous evaluation.",
    outcome: "Estimate and control the cost and quality of an AI product without equating cheap output with good output.",
  },
  {
    number: 6,
    title: "Interview preparation and complete system design",
    shortTitle: "Interview room",
    goal: "Combine technical knowledge into a clear, interactive design process and defend decisions under realistic constraints.",
    outcome: "Lead a system design discussion from clarification through trade-offs, failure handling, and future scaling.",
  },
] as const;

export const MODULES: Module[] = [
  { id: "m01", week: 1, position: 1, title: "Introduction to System Design", subtitle: "From code to systems", goal: "Distinguish software development from architecture and explain how components, boundaries, and decisions fit together.", estimatedMinutes: 35 },
  { id: "m02", week: 1, position: 2, title: "Requirements Engineering", subtitle: "What must it do — and how well?", goal: "Separate functional from non-functional requirements and turn vague product language into testable constraints.", estimatedMinutes: 35 },
  { id: "m03", week: 1, position: 3, title: "Capacity Estimation", subtitle: "Back-of-the-envelope reasoning", goal: "Estimate requests, bandwidth, and storage from explicit assumptions, including peak traffic and retention.", estimatedMinutes: 40 },
  { id: "m04", week: 1, position: 4, title: "Networking Fundamentals", subtitle: "The path of a request", goal: "Trace a request from browser to backend across DNS, TCP/TLS, HTTP, proxies, and a CDN, and explain where latency comes from.", estimatedMinutes: 40 },
  { id: "m05", week: 1, position: 5, title: "API Design", subtitle: "Contracts that survive change", goal: "Design resource-oriented APIs with sound methods, status codes, pagination, idempotency, and versioning.", estimatedMinutes: 40 },
  { id: "m06", week: 2, position: 1, title: "Database Fundamentals", subtitle: "Fit the store to the access pattern", goal: "Compare relational, document, key-value, wide-column, and graph databases using consistency and query needs rather than trends.", estimatedMinutes: 40 },
  { id: "m07", week: 2, position: 2, title: "Data Modelling", subtitle: "Entities, relationships, and change", goal: "Model entities and relationships, choose keys and constraints, and decide when denormalisation is worth its cost.", estimatedMinutes: 40 },
  { id: "m08", week: 2, position: 3, title: "Indexing and Query Performance", subtitle: "Reading the database's mind", goal: "Explain how B-tree and composite indexes work, interpret query plans, and recognise N+1 queries and connection exhaustion.", estimatedMinutes: 40 },
  { id: "m09", week: 2, position: 4, title: "Transactions and Concurrency", subtitle: "When two requests collide", goal: "Use ACID transactions, isolation levels, and locking strategies to prevent lost updates, double spends, and deadlocks.", estimatedMinutes: 45 },
  { id: "m10", week: 2, position: 5, title: "Caching and Content Delivery", subtitle: "Faster, cheaper — and easier to get wrong", goal: "Apply cache-aside, TTLs, eviction, invalidation, and CDN strategy while predicting stale reads and stampedes.", estimatedMinutes: 45 },
  { id: "m11", week: 3, position: 1, title: "Scaling Applications", subtitle: "More capacity, fewer assumptions", goal: "Scale stateless services horizontally, distribute traffic with load balancers, and find the real bottleneck.", estimatedMinutes: 40 },
  { id: "m12", week: 3, position: 2, title: "Distributed Databases", subtitle: "Replication, partitions, and their consequences", goal: "Reason about read replicas, replication lag, partitioning, hot keys, consistent hashing, and failover.", estimatedMinutes: 45 },
  { id: "m13", week: 3, position: 3, title: "Distributed Systems Fundamentals", subtitle: "Partial failure is the default", goal: "Explain consistency models, quorums, consensus, logical time, and what CAP actually constrains when a partition occurs.", estimatedMinutes: 45 },
  { id: "m14", week: 3, position: 4, title: "Queues and Asynchronous Processing", subtitle: "Decouple the request from the work", goal: "Use queues and event streams with retries, dead-letter queues, idempotent consumers, and transactional outbox.", estimatedMinutes: 45 },
  { id: "m15", week: 3, position: 5, title: "Reliability and Fault Tolerance", subtitle: "Design for the bad day", goal: "Remove single points of failure with timeouts, bounded retries with jitter, circuit breakers, bulkheads, failover, and recovery objectives.", estimatedMinutes: 45 },
  { id: "m16", week: 4, position: 1, title: "Observability", subtitle: "Can you see what the system is doing?", goal: "Investigate production symptoms using logs, metrics, traces, latency percentiles, and well-designed alerts.", estimatedMinutes: 40 },
  { id: "m17", week: 4, position: 2, title: "SLI, SLO and SLA", subtitle: "Reliability as an agreed target", goal: "Define user-centred SLIs, set SLOs and error budgets, and distinguish them from contractual SLAs.", estimatedMinutes: 35 },
  { id: "m18", week: 4, position: 3, title: "Application and Infrastructure Security", subtitle: "Design boundaries, not just filters", goal: "Apply authentication, authorisation, least privilege, tenant isolation, encryption, secret management, and defences against common web attacks.", estimatedMinutes: 45 },
  { id: "m19", week: 4, position: 4, title: "Deployment and Infrastructure", subtitle: "Change without breaking everything", goal: "Compare rolling, blue-green, and canary releases and choose containers, orchestration, and infrastructure tooling proportionate to the problem.", estimatedMinutes: 40 },
  { id: "m20", week: 4, position: 5, title: "System Design Trade-offs", subtitle: "There are no free wins", goal: "Make and communicate trade-offs across cost, reliability, consistency, latency, simplicity, and team capacity.", estimatedMinutes: 40 },
  { id: "m21", week: 5, position: 1, title: "Understanding LLMs and Tokens", subtitle: "The unit of context and cost", goal: "Explain tokenisation, input/output/reasoning tokens, context windows, output limits, and why token estimates are model-specific.", estimatedMinutes: 40 },
  { id: "m22", week: 5, position: 2, title: "Measuring AI Token Usage and Costs", subtitle: "From tokens to unit economics", goal: "Calculate AI cost per request, user, and month from separate input, cached-input, cache-write, and output prices, and connect it to rate limits and budgets.", estimatedMinutes: 50 },
  { id: "m23", week: 5, position: 3, title: "AI Context Management and Prompt Engineering", subtitle: "What the model can actually see", goal: "Design instructions, manage growing conversation context, use structured outputs and tools, and isolate untrusted input from prompt injection.", estimatedMinutes: 45 },
  { id: "m24", week: 5, position: 4, title: "Prompt Caching and AI Performance", subtitle: "Reuse the prefix, not the answer", goal: "Explain prompt cache eligibility, writes, reads, invalidation, cost effects, and latency effects, and measure the cache hit ratio.", estimatedMinutes: 40 },
  { id: "m25", week: 5, position: 5, title: "RAG and Vector Databases", subtitle: "Ground answers in retrieved evidence", goal: "Build and evaluate a retrieval pipeline: ingest, chunk, embed, retrieve, filter, rerank, cite, and refresh an index.", estimatedMinutes: 50 },
  { id: "m26", week: 5, position: 6, title: "AI Agents and Tool-Based Systems", subtitle: "Autonomy with guardrails", goal: "Design bounded tool-using workflows with explicit state, permissions, approvals, retries, timeouts, iteration limits, and cost controls.", estimatedMinutes: 45 },
  { id: "m27", week: 5, position: 7, title: "AI Evaluation and Production Monitoring", subtitle: "Quality is not the same as low cost", goal: "Evaluate relevance, groundedness, task success, latency, and cost with offline datasets, online signals, tracing, and model routing.", estimatedMinutes: 45 },
  { id: "m28", week: 6, position: 1, title: "The System Design Interview Framework", subtitle: "A repeatable way to think out loud", goal: "Lead a design discussion from clarification through requirements, estimation, APIs, data, architecture, bottlenecks, failures, security, and trade-offs.", estimatedMinutes: 40 },
  { id: "m29", week: 6, position: 2, title: "Real-World System Design Case Studies", subtitle: "Twelve guided design studios", goal: "Apply the full design process to twelve distinct products, from URL shorteners to AI coding assistants.", estimatedMinutes: 480 },
  { id: "m30", week: 6, position: 3, title: "Final Architecture Assessment", subtitle: "Your independent design review", goal: "Design an unfamiliar system end to end and receive a rubric-based report across twelve engineering competencies.", estimatedMinutes: 60 },
];

export const MODULE_BY_ID: Record<string, Module> = Object.fromEntries(MODULES.map((m) => [m.id, m]));

export const WEEKS_WITH_MODULES = WEEKS.map((week) => ({
  ...week,
  modules: MODULES.filter((m) => m.week === week.number),
}));

export const LEVEL_LABELS: Record<string, string> = {
  beginner: "Building foundations",
  foundation: "Foundation with guided practice",
  practitioner: "Practising engineer",
  advanced: "Independent designer",
};

export function startingLevelFromScore(score: number, total: number): {
  level: "beginner" | "foundation" | "practitioner" | "advanced";
  startLessonId: string;
  message: string;
} {
  const ratio = total > 0 ? score / total : 0;
  if (ratio >= 0.87) {
    return {
      level: "advanced",
      startLessonId: "m21-l01",
      message: "Your diagnostic shows strong architecture and data fundamentals. You can start with AI application systems and revisit any foundation lesson on demand.",
    };
  }
  if (ratio >= 0.67) {
    return {
      level: "practitioner",
      startLessonId: "m11-l01",
      message: "You have solid foundations. Start with scalability and distributed systems; targeted review will bring back any concepts you missed.",
    };
  }
  if (ratio >= 0.4) {
    return {
      level: "foundation",
      startLessonId: "m01-l01",
      message: "You have useful pieces of the picture. Start with Week 1 to connect them into a reliable design process. Some lessons may be quick test-outs for you.",
    };
  }
  return {
    level: "beginner",
    startLessonId: "m01-l01",
    message: "Start at the beginning. Every lesson assumes no prior distributed-systems experience, and you can move faster as concepts become familiar.",
  };
}
