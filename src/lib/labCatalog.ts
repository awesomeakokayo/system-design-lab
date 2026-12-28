import type { InteractionKind } from "@/content/types";

export type LabCatalogItem = {
  slug: string;
  title: string;
  tagline: string;
  kind: InteractionKind;
  preset?: string;
  minutes: number;
  tags: string[];
  accent: "accent" | "teal" | "lime" | "violet" | "amber";
};

export const LAB_CATALOG: LabCatalogItem[] = [
  { slug: "architecture", title: "Architecture Builder", tagline: "Place components, connect data flows, and test the design against a rubric.", kind: "architecture", preset: "basics", minutes: 12, tags: ["Architecture", "Trade-offs"], accent: "accent" },
  { slug: "request-flow", title: "Request Flow", tagline: "Follow a request through DNS, TLS, CDN, load balancer, app, cache, and database.", kind: "request-flow", minutes: 8, tags: ["Networking", "Latency"], accent: "teal" },
  { slug: "cache", title: "Caching Simulator", tagline: "Change TTL, eviction, and write strategy; see stale reads and database load.", kind: "cache", preset: "catalogue", minutes: 12, tags: ["Caching", "Consistency"], accent: "amber" },
  { slug: "queue", title: "Queue Simulator", tagline: "Build a backlog, lose acknowledgements, trigger retries, and handle dead letters.", kind: "queue", preset: "orders", minutes: 12, tags: ["Async", "Reliability"], accent: "violet" },
  { slug: "database", title: "Database Workbench", tagline: "Compare scans with index seeks, collide concurrent debits, and test replication lag.", kind: "database", preset: "index", minutes: 14, tags: ["Databases", "Concurrency"], accent: "teal" },
  { slug: "scale", title: "Scalability Simulator", tagline: "Add traffic and servers; find the bottleneck before latency explodes.", kind: "scale", preset: "web-tier", minutes: 10, tags: ["Scaling", "Capacity"], accent: "accent" },
  { slug: "failure", title: "Failure Simulator", tagline: "Respond to slow dependencies, primary failure, partitions, cache outages, and backlogs.", kind: "failure", preset: "slow-dependency", minutes: 14, tags: ["Incidents", "Fault tolerance"], accent: "amber" },
  { slug: "ai-cost", title: "AI Cost Calculator", tagline: "Estimate input, cached input, cache-write, and output costs; compare two configurations.", kind: "ai-cost", minutes: 10, tags: ["AI systems", "Unit economics"], accent: "lime" },
  { slug: "prompt-cache", title: "Prompt Caching Lab", tagline: "Find the reuse count where a cached prefix pays back its write premium.", kind: "prompt-cache", minutes: 8, tags: ["AI systems", "Caching"], accent: "teal" },
  { slug: "tokens", title: "Token Playground", tagline: "Inspect illustrative token pieces, compare with measured provider counts, and budget context.", kind: "tokens", minutes: 7, tags: ["AI systems", "Tokens"], accent: "violet" },
  { slug: "rag", title: "RAG Playground", tagline: "Chunk documents, retrieve with simulated vectors, cite evidence, and watch abstention.", kind: "rag", minutes: 14, tags: ["AI systems", "Retrieval"], accent: "accent" },
];

export const LAB_BY_SLUG = Object.fromEntries(LAB_CATALOG.map((lab) => [lab.slug, lab]));
