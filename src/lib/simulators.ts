/* Pure simulation engines used by the Engineering Lab and lesson embeds. Each model states
 * simplifying assumptions in the UI. These are teaching models, not capacity-planning tools. */

// ───────────────────────────── Capacity estimation ─────────────────────────────

export type CapacityInputs = {
  dailyActiveUsers: number;
  requestsPerUserPerDay: number;
  payloadKb: number;
  responseKb: number;
  writePercent: number;
  peakMultiplier: number;
  peakHours?: number;
  retentionDays: number;
  replicationFactor: number;
  recordKb: number;
};

export type CapacityEstimate = {
  requestsPerDay: number;
  averageRps: number;
  peakRps: number;
  peakWindowRps: number | null;
  readRps: number;
  writeRps: number;
  peakReadRps: number;
  peakWriteRps: number;
  averageBandwidthMbps: number;
  peakBandwidthMbps: number;
  writesPerDay: number;
  rawDailyStorageGb: number;
  retainedRawStorageTb: number;
  replicatedStorageTb: number;
  assumptions: string[];
};

const clampNonNeg = (n: number) => (Number.isFinite(n) && n > 0 ? n : 0);

export function estimateCapacity(input: CapacityInputs): CapacityEstimate {
  const dau = clampNonNeg(input.dailyActiveUsers);
  const reqPerUser = clampNonNeg(input.requestsPerUserPerDay);
  const payloadKb = clampNonNeg(input.payloadKb);
  const responseKb = clampNonNeg(input.responseKb);
  const writePercent = Math.min(100, clampNonNeg(input.writePercent));
  const peakMultiplier = Math.max(1, clampNonNeg(input.peakMultiplier) || 1);
  const retentionDays = clampNonNeg(input.retentionDays);
  const replicationFactor = Math.max(1, clampNonNeg(input.replicationFactor) || 1);
  const recordKb = clampNonNeg(input.recordKb);

  const requestsPerDay = dau * reqPerUser;
  const averageRps = requestsPerDay / 86_400;
  const peakRps = averageRps * peakMultiplier;
  const peakWindowRps =
    input.peakHours && input.peakHours > 0
      ? requestsPerDay * (peakMultiplier / input.peakHours) / 3600
      : null;
  const writeShare = writePercent / 100;
  const readShare = 1 - writeShare;
  const averageBandwidthMbps = (averageRps * (payloadKb + responseKb) * 8) / 1000;
  const peakBandwidthMbps = averageBandwidthMbps * peakMultiplier;
  const writesPerDay = requestsPerDay * writeShare;
  const rawDailyStorageGb = (writesPerDay * recordKb) / 1_000_000;
  const retainedRawStorageTb = (rawDailyStorageGb * retentionDays) / 1000;

  return {
    requestsPerDay,
    averageRps,
    peakRps,
    peakWindowRps,
    readRps: averageRps * readShare,
    writeRps: averageRps * writeShare,
    peakReadRps: peakRps * readShare,
    peakWriteRps: peakRps * writeShare,
    averageBandwidthMbps,
    peakBandwidthMbps,
    writesPerDay,
    rawDailyStorageGb,
    retainedRawStorageTb,
    replicatedStorageTb: retainedRawStorageTb * replicationFactor,
    assumptions: [
      "1 day = 86,400 seconds; 1 GB = 1,000,000 KB (decimal units for estimation).",
      "Storage covers new write records only. It excludes indexes, replication overhead inside the record size, backups, and media variants.",
      "Peak requests per second = average RPS × peak multiplier, applied uniformly to reads and writes.",
      "Bandwidth counts request plus response payload; TLS/HTTP overhead, retries, and TCP overhead are excluded.",
      "Retention multiplies raw daily write storage linearly; real systems also need compaction, deletion, and backup capacity.",
    ],
  };
}

// ───────────────────────────── Cache simulator ─────────────────────────────

export type CacheEviction = "lru" | "lfu" | "fifo";
export type CacheStrategy = "cache-aside" | "write-through";

export type CacheConfig = {
  capacity: number;
  ttlTicks: number;
  eviction: CacheEviction;
  strategy: CacheStrategy;
};

export type CacheEntry = {
  key: string;
  version: number;
  storedAt: number;
  lastAccessAt: number;
  hits: number;
};

export type CacheDbValue = { key: string; version: number };

export type CacheLogEntry = {
  tick: number;
  action: string;
  key: string;
  result: "hit" | "miss" | "write" | "invalidate" | "evict" | "expire";
  detail: string;
  stale?: boolean;
};

export type CacheState = {
  tick: number;
  entries: Record<string, CacheEntry>;
  db: Record<string, CacheDbValue>;
  hits: number;
  misses: number;
  dbReads: number;
  dbWrites: number;
  evictions: number;
  expirations: number;
  staleReads: number;
  invalidations: number;
  log: CacheLogEntry[];
};

export const CACHE_DB_KEYS = ["sku-1", "sku-2", "sku-3", "sku-4", "sku-5", "sku-6"];

export function createCacheState(keys: string[] = CACHE_DB_KEYS): CacheState {
  return {
    tick: 0,
    entries: {},
    db: Object.fromEntries(keys.map((key) => [key, { key, version: 1 }])),
    hits: 0,
    misses: 0,
    dbReads: 0,
    dbWrites: 0,
    evictions: 0,
    expirations: 0,
    staleReads: 0,
    invalidations: 0,
    log: [],
  };
}

function logCache(state: CacheState, entry: CacheLogEntry): CacheLogEntry[] {
  return [entry, ...state.log].slice(0, 40);
}

function chooseVictim(entries: Record<string, CacheEntry>, policy: CacheEviction): string | null {
  const candidates = Object.values(entries);
  if (candidates.length === 0) return null;
  candidates.sort((a, b) => {
    if (policy === "lru") return a.lastAccessAt - b.lastAccessAt || a.storedAt - b.storedAt || a.key.localeCompare(b.key);
    if (policy === "lfu") return a.hits - b.hits || a.lastAccessAt - b.lastAccessAt || a.key.localeCompare(b.key);
    return a.storedAt - b.storedAt || a.key.localeCompare(b.key);
  });
  return candidates[0].key;
}

function putCacheEntry(
  state: CacheState,
  cacheKey: string,
  version: number,
  config: CacheConfig,
): { state: CacheState; evicted?: string } {
  const entries = { ...state.entries };
  let evictions = state.evictions;
  let evicted: string | undefined;
  if (!entries[cacheKey] && Object.keys(entries).length >= Math.max(1, config.capacity)) {
    const victim = chooseVictim(entries, config.eviction);
    if (victim) {
      delete entries[victim];
      evictions += 1;
      evicted = victim;
    }
  }
  entries[cacheKey] = {
    key: cacheKey,
    version,
    storedAt: state.tick,
    lastAccessAt: state.tick,
    hits: 0,
  };
  return { state: { ...state, entries, evictions }, evicted };
}

export function cacheRequest(
  state: CacheState,
  key: string,
  action: "read" | "write" | "invalidate",
  config: CacheConfig,
): CacheState {
  const tick = state.tick + 1;
  const db = { ...state.db };
  if (!db[key]) db[key] = { key, version: 1 };
  let entries = { ...state.entries };
  let hits = state.hits;
  let misses = state.misses;
  let dbReads = state.dbReads;
  let dbWrites = state.dbWrites;
  let expirations = state.expirations;
  let staleReads = state.staleReads;
  let invalidations = state.invalidations;
  let log = state.log;
  const ttl = Math.max(1, config.ttlTicks);

  const existing = entries[key];
  if (existing && tick - existing.storedAt >= ttl) {
    delete entries[key];
    expirations += 1;
    log = logCache(state, { tick, action: "expire", key, result: "expire", detail: `TTL of ${ttl} operations elapsed; cached copy expired.` });
  }

  let next: CacheState = { ...state, tick, db, entries, hits, misses, dbReads, dbWrites, expirations, staleReads, invalidations, log };

  if (action === "read") {
    const entry = entries[key];
    if (entry) {
      hits += 1;
      const stale = entry.version < db[key].version;
      if (stale) staleReads += 1;
      entries = { ...entries, [key]: { ...entry, lastAccessAt: tick, hits: entry.hits + 1 } };
      log = logCache(next, {
        tick,
        action: "read",
        key,
        result: "hit",
        detail: stale
          ? `Served v${entry.version} from cache; database is already at v${db[key].version} — stale read.`
          : `Served v${entry.version} from cache; no database read.`,
        stale,
      });
      return { ...next, entries, hits, staleReads, log };
    }
    misses += 1;
    dbReads += 1;
    const dbVersion = db[key].version;
    const put = putCacheEntry({ ...next, entries, misses, dbReads, log }, key, dbVersion, config);
    log = logCache(
      { ...next, entries: put.state.entries, evictions: put.state.evictions, misses, dbReads },
      {
        tick,
        action: "read",
        key,
        result: put.evicted ? "evict" : "miss",
        detail: put.evicted
          ? `Cache miss → read v${dbVersion} from database → evicted ${put.evicted} (${config.eviction.toUpperCase()}) → cached ${key}.`
          : `Cache miss → read v${dbVersion} from database → cached ${key}.`,
      },
    );
    return { ...next, ...put.state, misses, dbReads, log };
  }

  if (action === "write") {
    db[key] = { key, version: db[key].version + 1 };
    dbWrites += 1;
    if (config.strategy === "write-through") {
      const put = putCacheEntry({ ...next, db, dbWrites, entries, log }, key, db[key].version, config);
      log = logCache(
        { ...put.state, db, dbWrites },
        {
          tick,
          action: "write",
          key,
          result: "write",
          detail: `Database updated to v${db[key].version}; write-through also updated the cache.`,
        },
      );
      return { ...put.state, db, dbWrites, log };
    }
    log = logCache(next, {
      tick,
      action: "write",
      key,
      result: "write",
      detail: `Database updated to v${db[key].version}. Cache-aside leaves the cached copy untouched until it is invalidated or expires.`,
    });
    return { ...next, db, dbWrites, log };
  }

  // invalidate
  if (entries[key]) {
    delete entries[key];
    invalidations += 1;
    log = logCache(next, { tick, action: "invalidate", key, result: "invalidate", detail: "Removed cached entry. The next read will fetch the current value from the database." });
  } else {
    log = logCache(next, { tick, action: "invalidate", key, result: "invalidate", detail: "Nothing was cached for this key." });
  }
  return { ...next, entries, invalidations, log };
}

export function runCachePattern(
  state: CacheState,
  keys: string[],
  action: "read" | "write" | "invalidate",
  config: CacheConfig,
): CacheState {
  return keys.reduce((current, key) => cacheRequest(current, key, action, config), state);
}

// ───────────────────────────── Queue simulator ─────────────────────────────

export type QueueConfig = {
  producersPerTick: number;
  consumerCapacity: number;
  maxAttempts: number;
  retryDelayTicks: number;
  failureRate: number; // 0..1
  down: boolean;
  idempotentConsumer: boolean;
  ackFailureRate: number; // 0..1; causes redelivery of an already processed message
};

export type QueueMessage = {
  id: string;
  attempts: number;
  availableAt: number;
  duplicate?: boolean;
};

export type QueueState = {
  tick: number;
  ready: QueueMessage[];
  delayed: QueueMessage[];
  nextId: number;
  processed: number;
  failedAttempts: number;
  dlq: number;
  dlqMessages: QueueMessage[];
  duplicates: number;
  deduplicated: number;
  totalEnqueued: number;
  history: { tick: number; backlog: number; processed: number; dlq: number }[];
  log: { tick: number; tone: "ok" | "warn" | "bad"; text: string }[];
};

export function createQueueState(): QueueState {
  return {
    tick: 0,
    ready: [],
    delayed: [],
    nextId: 1,
    processed: 0,
    failedAttempts: 0,
    dlq: 0,
    dlqMessages: [],
    duplicates: 0,
    deduplicated: 0,
    totalEnqueued: 0,
    history: [],
    log: [],
  };
}

export function queueBacklog(state: QueueState): number {
  return state.ready.length + state.delayed.length;
}

/** Advance one discrete tick. Randomness is injected so simulation and tests are reproducible. */
export function tickQueue(state: QueueState, config: QueueConfig, random: () => number): QueueState {
  const tick = state.tick + 1;
  const producerCount = Math.max(0, Math.floor(config.producersPerTick));
  const consumerCapacity = Math.max(0, Math.floor(config.consumerCapacity));
  const maxAttempts = Math.max(1, Math.floor(config.maxAttempts));
  const retryDelay = Math.max(0, Math.floor(config.retryDelayTicks));

  let ready = [...state.ready];
  let delayed = [...state.delayed];
  let nextId = state.nextId;
  let totalEnqueued = state.totalEnqueued;
  const logs: QueueState["log"] = [];

  for (let i = 0; i < producerCount; i++) {
    ready.push({ id: `m${nextId++}`, attempts: 0, availableAt: tick });
    totalEnqueued += 1;
  }

  // Move delayed retries whose backoff elapsed into the ready queue.
  const dueRetries = delayed.filter((m) => m.availableAt <= tick);
  delayed = delayed.filter((m) => m.availableAt > tick);
  ready.push(...dueRetries);

  let processed = state.processed;
  let failedAttempts = state.failedAttempts;
  let dlq = state.dlq;
  let duplicates = state.duplicates;
  let deduplicated = state.deduplicated;
  const dlqMessages = [...state.dlqMessages];

  if (!config.down && consumerCapacity > 0) {
    // Oldest ready messages are delivered first, except redelivered duplicates go to the back.
    const fresh = ready.filter((m) => !m.duplicate);
    const duplicatesQueue = ready.filter((m) => m.duplicate);
    const ordered = [...fresh, ...duplicatesQueue];
    const taken = ordered.slice(0, consumerCapacity);
    const remaining = ordered.slice(consumerCapacity);
    ready = remaining;

    for (const message of taken) {
      let failed = random() < config.failureRate;
      if (failed) {
        failedAttempts += 1;
        const attempts = message.attempts + 1;
        if (attempts >= maxAttempts) {
          dlq += 1;
          dlqMessages.push({ ...message, attempts });
          logs.push({ tick, tone: "bad", text: `${message.id} failed attempt ${attempts}/${maxAttempts} → dead-letter queue.` });
        } else {
          delayed.push({ ...message, attempts, availableAt: tick + retryDelay });
          logs.push({ tick, tone: "warn", text: `${message.id} failed attempt ${attempts}/${maxAttempts} → retry after ${retryDelay} tick(s).` });
        }
        continue;
      }
      if (message.duplicate) {
        // A redelivery after a lost acknowledgement: an idempotent consumer ignores the side effect.
        if (config.idempotentConsumer) deduplicated += 1;
        else duplicates += 1;
        logs.push({
          tick,
          tone: config.idempotentConsumer ? "ok" : "bad",
          text: config.idempotentConsumer
            ? `${message.id} was redelivered → duplicate detected and ignored (idempotent consumer).`
            : `${message.id} was redelivered → side effect applied twice (no idempotency).`,
        });
        continue;
      }
      processed += 1;
      const ackLost = random() < config.ackFailureRate;
      if (ackLost) {
        // The work succeeded but the broker did not receive the acknowledgement, so it will redeliver.
        ready.push({ ...message, duplicate: true, attempts: message.attempts + 1, availableAt: tick + 1 });
        logs.push({ tick, tone: "warn", text: `${message.id} processed, but acknowledgement was lost → broker will redeliver.` });
      }
    }
  } else if (consumerCapacity > 0 && config.down) {
    logs.push({ tick, tone: "bad", text: "Consumers are offline; backlog is growing." });
  }

  const nextState: QueueState = {
    tick,
    ready,
    delayed,
    nextId,
    processed,
    failedAttempts,
    dlq,
    dlqMessages: dlqMessages.slice(-12),
    duplicates,
    deduplicated,
    totalEnqueued,
    history: [...state.history, { tick, backlog: ready.length + delayed.length, processed, dlq }].slice(-80),
    log: [...logs.reverse(), ...state.log].slice(0, 40),
  };
  return nextState;
}

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ───────────────────────────── Scalability simulator ─────────────────────────────

export type ScaleInputs = {
  rps: number;
  servers: number;
  serverCapacityRps: number;
  cacheHitRate: number; // 0..1
  dbCapacityRps: number;
  baseLatencyMs: number;
};

export type ScaleResult = {
  rps: number;
  appCapacityRps: number;
  appUtilization: number;
  perServerRps: number;
  dbRps: number;
  dbUtilization: number;
  cacheAbsorbedRps: number;
  errorsPerSecond: number;
  errorRate: number;
  p95LatencyMs: number;
  bottleneck: "none" | "app" | "database";
  status: "healthy" | "watch" | "critical";
  suggestedServers: number;
  diagnosis: string[];
};

export function simulateScale(input: ScaleInputs): ScaleResult {
  const rps = clampNonNeg(input.rps);
  const servers = Math.max(1, Math.floor(clampNonNeg(input.servers) || 1));
  const serverCapacity = Math.max(1, clampNonNeg(input.serverCapacityRps));
  const cacheHitRate = Math.max(0, Math.min(0.99, clampNonNeg(input.cacheHitRate)));
  const dbCapacity = Math.max(1, clampNonNeg(input.dbCapacityRps));
  const baseLatency = Math.max(5, clampNonNeg(input.baseLatencyMs) || 40);

  const appCapacity = servers * serverCapacity;
  const appUtilization = rps / appCapacity;
  const acceptedRps = Math.min(rps, appCapacity);
  const dbRps = acceptedRps * (1 - cacheHitRate);
  const dbUtilization = dbRps / dbCapacity;
  const cacheAbsorbedRps = acceptedRps * cacheHitRate;

  // Application requests beyond capacity are rejected at the edge. Database capacity is modelled
  // with a sharp knee at 100% utilization; above it, reads queue and fail.
  const appOverflow = Math.max(0, rps - appCapacity);
  const dbOverflow = Math.max(0, dbRps - dbCapacity);
  const errorsPerSecond = Math.min(rps, appOverflow + dbOverflow);
  const errorRate = rps > 0 ? errorsPerSecond / rps : 0;

  const appWait = appUtilization >= 0.98 ? 1800 : baseLatency * 0.35 * (appUtilization / Math.max(0.02, 1 - appUtilization));
  const dbWait = dbUtilization >= 0.98 ? 3200 : baseLatency * 0.55 * (dbUtilization / Math.max(0.02, 1 - dbUtilization));
  const p95 = Math.round((rps === 0 ? 0 : baseLatency + 4 + appWait + dbWait) * 10) / 10;

  let bottleneck: ScaleResult["bottleneck"] = "none";
  if (appOverflow > 0 || dbOverflow > 0) {
    bottleneck = dbOverflow > 0 ? "database" : "app";
  } else if (Math.max(appUtilization, dbUtilization) >= 0.7) {
    bottleneck = dbUtilization >= appUtilization ? "database" : "app";
  }
  const worst = Math.max(appUtilization, dbUtilization, errorRate > 0 ? 1.5 : 0);
  const status: ScaleResult["status"] = errorRate > 0 || worst >= 1 ? "critical" : worst >= 0.7 ? "watch" : "healthy";
  const suggestedServers = Math.max(1, Math.ceil(rps / (serverCapacity * 0.7)));

  const diagnosis: string[] = [];
  if (rps === 0) diagnosis.push("No traffic yet. Raise requests per second to load the system.");
  if (appOverflow > 0) diagnosis.push(`The application tier is short by ${Math.round(appOverflow).toLocaleString()} RPS of capacity.`);
  if (dbOverflow > 0) diagnosis.push(`The database is receiving ${Math.round(dbOverflow).toLocaleString()} RPS more than it can serve. Add cache hits, read replicas, or reduce database work.`);
  if (appUtilization >= 0.7 && appOverflow === 0 && dbOverflow === 0) diagnosis.push("Application servers are approaching saturation; response time rises non-linearly past about 70–80% utilization.");
  if (dbUtilization >= 0.7 && dbOverflow === 0 && appUtilization < 0.7) diagnosis.push("The database is the busiest tier. More application servers alone will not help.");
  if (cacheHitRate > 0.6 && dbUtilization < 0.7) diagnosis.push(`The cache is absorbing ${Math.round(cacheAbsorbedRps).toLocaleString()} RPS, keeping the database at ${Math.round(dbUtilization * 100)}% utilization.`);
  if (status === "healthy") diagnosis.push("Both tiers have headroom in this model. Remember: latency, not just utilization, is the user-facing signal.");
  if (errorRate > 0) diagnosis.push(`Estimated error rate is ${(errorRate * 100).toFixed(1)}% from overload. Timeouts and load shedding should fail fast rather than queue forever.`);

  return {
    rps,
    appCapacityRps: appCapacity,
    appUtilization,
    perServerRps: rps / servers,
    dbRps,
    dbUtilization,
    cacheAbsorbedRps,
    errorsPerSecond,
    errorRate,
    p95LatencyMs: p95,
    bottleneck,
    status,
    suggestedServers,
    diagnosis,
  };
}
